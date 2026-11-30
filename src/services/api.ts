import {
  AdversarialReviewSchema,
  AgentAnalysisSchema,
  DecisionSynthesisSchema,
  type AdversarialReview,
  type AgentAnalysis,
  type AgentRole,
  type DecisionInput,
  type DecisionSynthesis,
  type ScenarioControls,
  type ServerHealth,
} from '../shared/types.ts';

const CLIENT_TIMEOUT_MS = 50000;

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status: number;
  public readonly retryable: boolean;

  constructor(code: string, message: string, status: number, retryable = false) {
    super(message);
    this.name = 'ApiClientError';
    this.code = code;
    this.status = status;
    this.retryable = retryable;
  }
}

function mapHttpStatusToMessage(status: number, serverMessage?: string): string {
  if (serverMessage && serverMessage.trim().length > 0) {
    return serverMessage.trim();
  }
  switch (status) {
    case 400:
      return 'Invalid decision payload (HTTP 400). Verify all required fields and try again.';
    case 401:
      return 'Gemini API authentication failed (HTTP 401). Check your server GEMINI_API_KEY configuration.';
    case 403:
      return 'Gemini API access denied (HTTP 403). Verify your GEMINI_API_KEY permissions in Settings > Secrets.';
    case 429:
      return 'Gemini API rate limit or quota exceeded (HTTP 429). Wait a moment before retrying or switch to Offline Demo Mode.';
    case 500:
      return 'Internal server error during AI analysis (HTTP 500). Please retry or switch to Offline Demo Mode.';
    case 503:
      return 'AI service is temporarily unavailable or GEMINI_API_KEY is not configured (HTTP 503).';
    case 504:
      return 'Gemini API request timed out (HTTP 504). Please retry or switch to Offline Demo Mode.';
    default:
      return `Server responded with unexpected status HTTP ${status}.`;
  }
}

async function postJson<T>(
  url: string,
  body: unknown,
  externalSignal?: AbortSignal
): Promise<T> {
  if (externalSignal?.aborted) {
    throw new ApiClientError('ABORTED', 'Analysis cancelled by user.', 0, false);
  }

  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, CLIENT_TIMEOUT_MS);

  const onExternalAbort = () => {
    controller.abort();
  };
  externalSignal?.addEventListener('abort', onExternalAbort, { once: true });

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (externalSignal?.aborted) {
      throw new ApiClientError('ABORTED', 'Analysis cancelled by user.', 0, false);
    }
    if (timedOut || (err instanceof DOMException && err.name === 'AbortError')) {
      throw new ApiClientError(
        'TIMEOUT',
        'Live AI request timed out after 50 seconds. Retry this step or switch to Offline Demo Mode.',
        504,
        true
      );
    }
    throw new ApiClientError(
      'NETWORK_ERROR',
      'Unable to reach the Decision Twin AI backend server. Check your connection or switch to Offline Demo Mode.',
      0,
      true
    );
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }

  const rawText = await response.text();
  let parsed: unknown = null;
  if (rawText.trim().length > 0) {
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const errObj =
      typeof parsed === 'object' && parsed !== null && 'error' in parsed
        ? (parsed as { error?: { code?: string; message?: string; retryable?: boolean } })
            .error
        : undefined;

    const retryable =
      typeof errObj?.retryable === 'boolean'
        ? errObj.retryable
        : response.status === 500 ||
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504;

    throw new ApiClientError(
      errObj?.code ?? `HTTP_${response.status}`,
      mapHttpStatusToMessage(response.status, errObj?.message),
      response.status,
      retryable
    );
  }

  if (parsed === null || typeof parsed !== 'object') {
    throw new ApiClientError(
      'INVALID_RESPONSE',
      'The server returned an unexpected non-JSON response. Please retry or switch to Offline Demo Mode.',
      502,
      true
    );
  }

  return parsed as T;
}

export async function fetchServerHealth(): Promise<ServerHealth> {
  try {
    const res = await fetch('/api/health', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return {
        ok: false,
        liveAiConfigured: false,
        model: 'gemini-3.1-flash-lite',
        protocolVersion: 'DTIP v1.0',
      };
    }
    const data = await res.json();
    return {
      ok: Boolean(data?.ok),
      liveAiConfigured: Boolean(data?.liveAiConfigured),
      model: typeof data?.model === 'string' ? data.model : 'gemini-3.1-flash-lite',
      protocolVersion:
        typeof data?.protocolVersion === 'string'
          ? data.protocolVersion
          : 'DTIP v1.0',
    };
  } catch {
    return {
      ok: false,
      liveAiConfigured: false,
      model: 'gemini-3.1-flash-lite',
      protocolVersion: 'DTIP v1.0',
    };
  }
}

export async function analyzeSpecialistAgentApi(
  decision: DecisionInput,
  agentRole: AgentRole,
  signal?: AbortSignal
): Promise<{ analysis: AgentAnalysis; model: string; durationMs: number }> {
  const raw = await postJson<{
    analysis?: unknown;
    model?: unknown;
    durationMs?: unknown;
  }>('/api/agents/analyze', { decision, agentRole }, signal);

  const validated = AgentAnalysisSchema.safeParse(raw.analysis);
  if (!validated.success) {
    throw new ApiClientError(
      'INVALID_RESPONSE',
      `Received an incomplete or malformed ${agentRole} agent response from the server. Please retry this agent.`,
      502,
      true
    );
  }

  return {
    analysis: {
      ...validated.data,
      agentRole,
    },
    model: typeof raw.model === 'string' ? raw.model : 'gemini-3.1-flash-lite',
    durationMs: typeof raw.durationMs === 'number' ? raw.durationMs : 0,
  };
}

export async function runAdversarialReviewApi(
  decision: DecisionInput,
  agentAnalyses: AgentAnalysis[],
  signal?: AbortSignal
): Promise<{
  adversarialReview: AdversarialReview;
  model: string;
  durationMs: number;
}> {
  const raw = await postJson<{
    adversarialReview?: unknown;
    model?: unknown;
    durationMs?: unknown;
  }>('/api/adversarial-review', { decision, agentAnalyses }, signal);

  const validated = AdversarialReviewSchema.safeParse(raw.adversarialReview);
  if (!validated.success) {
    throw new ApiClientError(
      'INVALID_RESPONSE',
      'Received an incomplete or malformed adversarial review response from the server. Please retry.',
      502,
      true
    );
  }

  return {
    adversarialReview: validated.data,
    model: typeof raw.model === 'string' ? raw.model : 'gemini-3.1-flash-lite',
    durationMs: typeof raw.durationMs === 'number' ? raw.durationMs : 0,
  };
}

export async function runDecisionSynthesisApi(
  decision: DecisionInput,
  agentAnalyses: AgentAnalysis[],
  adversarialReview: AdversarialReview,
  scenarioControls?: ScenarioControls,
  signal?: AbortSignal
): Promise<{ synthesis: DecisionSynthesis; model: string; durationMs: number }> {
  const raw = await postJson<{
    synthesis?: unknown;
    model?: unknown;
    durationMs?: unknown;
  }>(
    '/api/synthesize',
    {
      decision,
      agentAnalyses,
      adversarialReview,
      scenarioControls,
    },
    signal
  );

  const validated = DecisionSynthesisSchema.safeParse(raw.synthesis);
  if (!validated.success) {
    throw new ApiClientError(
      'INVALID_RESPONSE',
      'Received an incomplete or malformed decision synthesis response from the server. Please retry.',
      502,
      true
    );
  }

  return {
    synthesis: validated.data,
    model: typeof raw.model === 'string' ? raw.model : 'gemini-3.1-flash-lite',
    durationMs: typeof raw.durationMs === 'number' ? raw.durationMs : 0,
  };
}
