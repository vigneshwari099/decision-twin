# Decision Twin AI — System Architecture

**Product:** Decision Twin AI (*Simulate Before You Decide.*)  
**Team:** INNOVEXERA (*INNOVATE. AUTOMATE. ELEVATE.*)  
**Hackathon:** Hack2Skill BUILD 2036 — *Applied AI & Agentic Intelligence*  
**Live Demo:** [https://decision-twin.ai.studio/](https://decision-twin.ai.studio/)

---

## Architectural Overview

Decision Twin AI is a full-stack TypeScript web application powered by a React 19 + Vite 8 frontend and an Express backend hosting server-side Google Gemini (`@google/genai`) orchestration. All API credentials (`GEMINI_API_KEY`) remain strictly server-side and are never bundled into browser assets.

---

## End-to-End DTIP Orchestration Diagram

```mermaid
flowchart TD
    User["Decision Sponsor (Browser UI)<br/>Wrapped in React ErrorBoundary"] --> Input["Decision Input Workspace<br/>12-Field Zod Form + Plain-Text Upload"]
    Input --> ModeSwitch{"Execution Mode?"}

    ModeSwitch -->|"Offline Demo Mode"| OfflineEngine["Deterministic Offline Engine<br/>Pre-Authored Cases & Heuristics"]
    ModeSwitch -->|"Live Gemini AI Mode"| SeqOrch["Sequential Live Orchestrator (App.tsx)<br/>1 In-Flight Request + 750ms Pacing + AbortController"]

    subgraph Server["Express Backend (Port 3000) — Server-Side @google/genai (gemini-3.1-flash-lite)"]
        SeqOrch -->|"1–4. POST /api/agents/analyze"| AgentRoute["Express Validation (128KB Cap + Zod)<br/>+ Request Disconnect Abort Signal"]
        AgentRoute --> A1["Stage 2a: Financial Intelligence Agent"]
        AgentRoute --> A2["Stage 2b: Operational Intelligence Agent"]
        AgentRoute --> A3["Stage 2c: Governance & Compliance Agent"]
        AgentRoute --> A4["Stage 2d: Human & Societal Impact Agent"]

        A1 --> Guard["Prompt-Injection Delimiters<br/>+ JSON responseSchema + Server Zod"]
        A2 --> Guard
        A3 --> Guard
        A4 --> Guard

        Guard -->|"5. POST /api/adversarial-review"| Adv["Stage 4: Independent Adversarial Review<br/>Structured Conflict Matrix (No Fake Consensus)"]
        Adv -->|"6. POST /api/synthesize"| Synth["Stage 5 & 7: Decision Synthesis<br/>3 Counterfactuals + 3 Alternatives + DFI Inputs + Action Plan"]
    end

    Synth --> ClientZod["Client API Layer (src/services/api.ts)<br/>50s Timeout + Strict JSON + Client Zod Validation"]
    OfflineEngine --> Arena["Agent Arena & Cross-Agent Review<br/>Live Status, Cancel, Retry Incomplete, Preserved Partial Results"]
    ClientZod --> Arena

    Arena --> ScenarioLab["Scenario Lab<br/>Instant Deterministic TS Stress Sliders<br/>+ Recharts + Decision Fragility Index (DFI)"]
    ScenarioLab -->|"Optional Explicit Trigger:<br/>Re-evaluate with AI"| Synth
    ScenarioLab --> Human["Stage 8: Human Approval Workflow<br/>Accept / Request Further Review / Reject"]
    Human --> Passport["Decision Passport<br/>Print/PDF, JSON Export, Executive Summary"]
    Passport --> History["Decision History<br/>Opt-In localStorage (Uploaded Evidence Stripped)"]
```

---

## Repository & Module Structure

```text
/
├── server.ts                      # Express server, 128KB JSON cap, Zod route validation, abort propagation, Vite dev / prod static serving
├── server/
│   └── gemini.ts                  # Server-side @google/genai client, ThinkingLevel.MINIMAL, 22s AbortController timeout, 1 retry, 4 agents + adversarial + synthesis
├── src/
│   ├── main.tsx                   # React 19 entrypoint wrapped in application-level ErrorBoundary
│   ├── App.tsx                    # Workspace state, sequential 6-stage live orchestrator, AbortController cancel, retry-incomplete & mode controls
│   ├── components/
│   │   ├── ErrorBoundary.tsx      # Application-level crash guard with Resume Workspace & cache recovery
│   │   ├── Layout.tsx             # Persistent collapsible sidebar, mobile drawer, header bar, Offline Demo banner
│   │   └── Logo.tsx               # Original interconnected geometric Decision Twin AI SVG mark
│   ├── views/
│   │   ├── CommandCenter.tsx      # Derived simulation KPIs, active spotlight, sample case loaders, specialist roster
│   │   ├── DecisionInput.tsx      # 12-field Zod-validated intake form, plain-text file reader, mode switcher
│   │   ├── AgentArena.tsx         # Live per-agent status cards, Cancel/Retry/Offline controls, evidence drawers, adversarial conflict matrix
│   │   ├── ScenarioLab.tsx        # Deterministic stress sliders, Recharts financial & DFI charts, counterfactuals & alternatives
│   │   ├── DecisionPassport.tsx   # Printable PDF dossier, JSON export, executive summary copy, local Human Approval recording
│   │   ├── DecisionHistory.tsx    # Search/filter/reopen/duplicate/delete history with explicit storage consent
│   │   └── HowItWorks.tsx         # Interactive DTIP v1.0 guide, proposed commercial model & post-MVP roadmap
│   ├── services/
│   │   ├── api.ts                 # Typed fetch wrapper with 50s timeout, AbortSignal, HTTP error mapping & client-side Zod validation
│   │   └── storage.ts             # Privacy-safe localStorage adapter (strips uploaded evidence, normalizes loaded records)
│   └── shared/
│       ├── types.ts               # Shared TypeScript interfaces & hardened Zod schemas (frontend + backend)
│       ├── scoring.ts             # Deterministic DFI formula & Scenario Lab stress-testing math
│       ├── sampleData.ts          # 3 preloaded enterprise cases & offline demonstration datasets
│       └── exportUtils.ts         # JSON exporter, executive summary builder, INR & recommendation formatters
├── public/
│   └── favicon.ico                # Application icon asset
├── README.md                      # Submission overview, local/Docker setup, Live vs Offline guide
├── ARCHITECTURE.md                # System architecture, Mermaid diagram & security controls
├── DTIP.md                        # Decision Twin Intelligence Protocol (DTIP v1.0) specification
├── Dockerfile                     # Production Node 22 Alpine container definition
├── .dockerignore                  # Excludes secrets, node_modules, and build artifacts from Docker builds
├── .env.example                   # Safe environment variable template (no credentials)
└── .gitignore                     # Protects .env*, keys, secrets, logs, and build artifacts
```

---

## Deterministic Decision Fragility Index (DFI)

Computed deterministically in `src/shared/scoring.ts` so every stress-slider change updates instantaneously without extra LLM calls:

```text
DFI = clamp(
  0.30 × financialStress +
  0.25 × operationalRisk +
  0.20 × conflictRisk +
  0.15 × evidenceGap +
  0.10 × stakeholderRisk,
  0, 100
)
```

| Score Range | Classification |
| :--- | :--- |
| `0–25` | Resilient |
| `26–50` | Manageable |
| `51–75` | Fragile |
| `76–100` | Critical |

---

## Reliability, Resilience & Security Controls

1. **Server-Only Secrets**: `GEMINI_API_KEY` is read strictly from `process.env` inside `server/gemini.ts`, never logged, and never exposed to client code or bundles. `GET /api/health` returns only a boolean `liveAiConfigured` indicator.
2. **Dual-Layer Runtime Validation**: Every API request is bounded (`128kb` JSON cap) and validated via Zod on the Express backend; every Gemini response is constrained by `responseSchema` + validated via Zod on the server AND re-validated via Zod in `src/services/api.ts` before updating React state.
3. **Prompt-Injection Delimiters**: User-entered fields and uploaded supporting documents are sanitized, length-capped, and enclosed in `<UNTRUSTED_DECISION_CONTEXT>` and `<UNTRUSTED_SUPPORTING_EVIDENCE>` blocks with explicit system instructions to ignore embedded directives.
4. **Rate-Limit-Safe Sequential Orchestration**: Specialist agents run sequentially (1 in-flight request at a time with 750ms pacing) to avoid concurrent quota bursts (`HTTP 429`), while preserving all already-completed agent outputs if a later stage fails.
5. **Bounded Timeouts & Real Abort Propagation**:
   - Server enforces a `22s` per-attempt timeout using `AbortController` passed directly to `@google/genai`'s `config.abortSignal`, with at most **1 retry** (`1s` backoff) for recoverable errors (`TIMEOUT`, `INVALID_RESPONSE`, `500`, `503`).
   - Primary model is `gemini-3.1-flash-lite` (`ThinkingLevel.MINIMAL`); `gemini-4-hydrogen` (`ThinkingLevel.LOW`) is only attempted on HTTP 404 `MODEL_UNAVAILABLE`.
   - Express wires `res.on('close')` to an `AbortController` so cancelled or closed browser requests immediately abort upstream Gemini sockets.
   - Client timeout (`50s`) safely covers the server's bounded retry window without cutting off an in-progress retry.
6. **Crash-Proof UI**: Application-level `ErrorBoundary`, defensive array/null guards across every view, and `try/catch/finally` loading-state cleanup guarantee the sidebar, header, and workspace remain usable even during errors or partial failures.
7. **Privacy-Conscious Local Storage**: Uploaded supporting evidence text is stripped before saving to `localStorage`, and custom user decisions are only saved locally after explicit user consent.
