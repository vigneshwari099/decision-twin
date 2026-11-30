import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';
import {
  GEMINI_MODEL,
  GeminiServiceError,
  isLiveAiConfigured,
  runAdversarialReview,
  runDecisionSynthesis,
  runSpecialistAgent,
} from './server/gemini.ts';
import {
  AdversarialReviewSchema,
  AgentAnalysisSchema,
  AgentRoleSchema,
  DecisionInputSchema,
  METHODOLOGY_VERSION,
  RiskToleranceSchema,
} from './src/shared/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const AnalyzeAgentRequestSchema = z.object({
  decision: DecisionInputSchema,
  agentRole: AgentRoleSchema,
});

const AdversarialRequestSchema = z.object({
  decision: DecisionInputSchema,
  agentAnalyses: z.array(AgentAnalysisSchema).min(1).max(4),
});

const SynthesisRequestSchema = z.object({
  decision: DecisionInputSchema,
  agentAnalyses: z.array(AgentAnalysisSchema).min(1).max(4),
  adversarialReview: AdversarialReviewSchema,
  scenarioControls: z
    .object({
      budgetOverrunPct: z.number().min(0).max(60),
      revenueShortfallPct: z.number().min(0).max(50),
      implementationDelayMonths: z.number().min(0).max(12),
      riskTolerance: RiskToleranceSchema,
    })
    .optional(),
});

function handleApiError(res: Response, route: string, err: unknown): void {
  if (err instanceof z.ZodError) {
    console.warn(`[DTIP API] ${route} validation failed`);
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request payload failed validation. Verify all required fields and input limits.',
        details: err.issues.slice(0, 5).map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    });
    return;
  }

  if (err instanceof GeminiServiceError) {
    console.warn(`[DTIP API] ${route} failed with ${err.code} (${err.statusCode})`);
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        retryable: err.retryable,
      },
    });
    return;
  }

  console.error(`[DTIP API] ${route} unexpected server error`);
  res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred while processing the simulation request.',
      retryable: true,
    },
  });
}

async function startServer() {
  const app = express();

  app.disable('x-powered-by');
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  // Strict request body size cap to protect against oversized untrusted payloads
  app.use(express.json({ limit: '128kb' }));

  // Handle malformed JSON payloads cleanly
  app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err && 'status' in err && (err as { status?: number }).status === 400) {
      res.status(400).json({
        error: {
          code: 'INVALID_JSON',
          message: 'Malformed JSON request body.',
        },
      });
      return;
    }
    if (err && 'status' in err && (err as { status?: number }).status === 413) {
      res.status(413).json({
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: 'Decision context or supporting evidence exceeds the 128KB request limit.',
        },
      });
      return;
    }
    next(err);
  });

  // Health & mode availability endpoint (never exposes API keys)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      liveAiConfigured: isLiveAiConfigured(),
      model: GEMINI_MODEL,
      protocolVersion: METHODOLOGY_VERSION,
    });
  });

  function createRequestAbortSignal(res: Response): AbortSignal {
    const controller = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) {
        controller.abort();
      }
    });
    return controller.signal;
  }

  // Specialist agent endpoint (called by frontend for real per-agent status & retry)
  app.post('/api/agents/analyze', async (req: Request, res: Response) => {
    const signal = createRequestAbortSignal(res);
    try {
      const payload = AnalyzeAgentRequestSchema.parse(req.body);
      const started = Date.now();
      const result = await runSpecialistAgent(payload.decision, payload.agentRole, signal);
      if (res.writableEnded) return;
      res.json({
        analysis: result.data,
        model: result.modelUsed,
        durationMs: Date.now() - started,
      });
    } catch (err) {
      if (signal.aborted || res.writableEnded) return;
      handleApiError(res, 'POST /api/agents/analyze', err);
    }
  });

  // Independent adversarial cross-agent review endpoint
  app.post('/api/adversarial-review', async (req: Request, res: Response) => {
    const signal = createRequestAbortSignal(res);
    try {
      const payload = AdversarialRequestSchema.parse(req.body);
      const started = Date.now();
      const result = await runAdversarialReview(
        payload.decision,
        payload.agentAnalyses,
        signal
      );
      if (res.writableEnded) return;
      res.json({
        adversarialReview: result.data,
        model: result.modelUsed,
        durationMs: Date.now() - started,
      });
    } catch (err) {
      if (signal.aborted || res.writableEnded) return;
      handleApiError(res, 'POST /api/adversarial-review', err);
    }
  });

  // Final decision synthesis & counterfactual scenario generation endpoint
  app.post('/api/synthesize', async (req: Request, res: Response) => {
    const signal = createRequestAbortSignal(res);
    try {
      const payload = SynthesisRequestSchema.parse(req.body);
      const started = Date.now();
      const result = await runDecisionSynthesis(
        payload.decision,
        payload.agentAnalyses,
        payload.adversarialReview,
        payload.scenarioControls,
        signal
      );
      if (res.writableEnded) return;
      res.json({
        synthesis: result.data,
        model: result.modelUsed,
        durationMs: Date.now() - started,
      });
    } catch (err) {
      if (signal.aborted || res.writableEnded) return;
      handleApiError(res, 'POST /api/synthesize', err);
    }
  });

  // Reject unknown API routes with JSON rather than HTML fallback
  app.all('/api/{*splat}', (_req: Request, res: Response) => {
    res.status(404).json({
      error: {
        code: 'NOT_FOUND',
        message: 'Requested API endpoint does not exist.',
      },
    });
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('{*splat}', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    } else {
      app.get('{*splat}', (_req: Request, res: Response) => {
        res
          .status(503)
          .send('Production build not found. Run "npm run build" before starting in production mode.');
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `Decision Twin AI server running on http://0.0.0.0:${PORT} (mode: ${IS_PRODUCTION ? 'production' : 'development'}, liveAI: ${isLiveAiConfigured() ? 'configured' : 'offline-ready'})`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start Decision Twin AI server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
