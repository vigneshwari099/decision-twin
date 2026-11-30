# Decision Twin AI

**Simulate Before You Decide.**

**Live Demo:** [https://decision-twin.ai.studio/](https://decision-twin.ai.studio/)

| Field | Details |
| :--- | :--- |
| **Product** | Decision Twin AI |
| **Product Tagline** | Simulate Before You Decide. |
| **Team / Company** | **INNOVEXERA** |
| **Company Tagline** | *INNOVATE. AUTOMATE. ELEVATE.* |
| **Hackathon** | Hack2Skill **BUILD 2036** |
| **Frontier** | Applied AI & Agentic Intelligence |
| **Category** | Enterprise Agentic Decision Intelligence |
| **Protocol** | Decision Twin Intelligence Protocol (**DTIP v1.0**) |

---

## Problem Statement

Organisations routinely commit capital, workforce capacity, technology investments, and operational changes without evaluating interconnected financial, operational, regulatory, and human consequences together.

- **Traditional dashboards** report historical performance rather than simulating future strategic choices.
- **Single-prompt AI assistants** frequently overlook conflicting departmental priorities, unverified assumptions, and hidden cross-domain dependencies.

**Decision Twin AI** creates a structured virtual decision simulation prior to real-world execution—combining four independent specialist AI agents, adversarial cross-agent review, counterfactual scenario analysis, a deterministic Decision Fragility Index (DFI), and human-in-the-loop Decision Passport governance.

---

## Core Innovation: Decision Twin Intelligence Protocol (DTIP v1.0)

Decision Twin AI implements the 8-stage **Decision Twin Intelligence Protocol (DTIP v1.0)** for transparent, traceable decision support rather than autonomous execution:

1. **Decision Context Ingestion** — Captures structured business context, budget, timeline, constraints, key assumptions, stakeholders, risk tolerance, and optional plain-text supporting evidence (`.txt`, `.md`, `.csv`, `.json`).
2. **Independent Specialist Agent Analysis** — Executes four separate specialist evaluations sequentially (with live per-agent progress and preserved partial results):
   - **Financial Intelligence Agent** (capital adequacy, cash flow, hidden OpEx, break-even & downside stress)
   - **Operational Intelligence Agent** (execution sequencing, capacity, legacy integration & bottlenecks)
   - **Governance & Compliance Agent** (regulatory awareness, data privacy, security, contractual dependencies & verification flags)
   - **Human & Societal Impact Agent** (workforce transition, customer trust, accessibility & equity)
3. **Evidence & Assumption Mapping** — Anchors findings to supplied context, distinguishes assumptions from facts, and explicitly surfaces missing information.
4. **Adversarial Cross-Agent Review** — An independent review stage cross-examines all specialist reports to build a structured conflict matrix without fabricating consensus.
5. **Counterfactual Scenario Comparison** — Generates Optimistic, Baseline, and Adverse scenarios alongside Immediate, Phased, and Defer alternatives, paired with instant deterministic stress-testing sliders.
6. **Decision Fragility Index (DFI)** — Transparent deterministic weighted heuristic (`0–100`) classified as **Resilient** (`0–25`), **Manageable** (`26–50`), **Fragile** (`51–75`), or **Critical** (`76–100`).
7. **Final Decision Synthesis** — Consolidates agent findings and unresolved conflicts into a structured recommendation, pre-conditions, verification items, and a prioritised `P0 / P1 / P2` action plan.
8. **Human Approval & Decision Passport** — Records local human-in-the-loop governance (`Accept`, `Request Further Review`, `Reject`) and exports a printable PDF, structured JSON dossier, or executive summary.

> Full protocol specification: [`DTIP.md`](./DTIP.md)  
> Full system architecture & Mermaid diagram: [`ARCHITECTURE.md`](./ARCHITECTURE.md)

---

## Key Capabilities

- **Command Center**: Live KPI metrics derived from active/stored simulations, active simulation spotlight, specialist agent roster, quick-start sample loaders, and recent simulation history.
- **Decision Input Workspace**: Zod-validated 12-field enterprise intake form, plain-text evidence upload, editable sample presets, and explicit **Live AI Mode** vs. **Offline Demo Mode** selection.
- **Agent Arena & Adversarial Review**: Real-time per-agent status tracking (`Waiting`, `Analysing`, `Completed`, `Failed`), active progress banner, **Cancel Analysis**, **Retry Analysis** (retrying only incomplete stages while preserving completed agents), **Switch to Offline Demo**, expandable evidence drawers, and interactive Cross-Agent Conflict Matrix.
- **Scenario Lab**: Instant deterministic TypeScript stress-testing controls (Budget Overrun %, Benefit Shortfall %, Implementation Delay, Risk Tolerance), interactive Recharts financial and DFI component visualisations, counterfactual scenario cards, alternative path comparisons, and explicit **Re-evaluate with AI** trigger.
- **Decision Passport**: Print / Save as PDF via dedicated `@media print` styling, Download JSON, Copy Executive Summary, and local Human Approval recording.
- **Decision History**: Search, filter, reopen, duplicate, delete, and clear local records with explicit opt-in privacy consent (uploaded evidence files are never persisted to `localStorage`).
- **How It Works**: Interactive walkthrough of DTIP v1.0, proposed commercial model, and post-MVP roadmap.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Recharts, application-level React `ErrorBoundary`
- **Backend**: Node.js, Express, `tsx` TypeScript runtime, Zod runtime schema validation (enforced on both server and client)
- **AI Orchestration**: Official `@google/genai` TypeScript SDK (server-side only; `gemini-3.1-flash-lite` with `ThinkingLevel.MINIMAL` and strict JSON `responseSchema`, plus bounded fallback to `gemini-4-hydrogen` only if unavailable; no Google Search grounding enabled)
- **Persistence**: Browser `localStorage` for non-sensitive demonstration history and opt-in local records (no external database or authentication required for MVP)

---

## Local Installation & Startup

### Prerequisites

- **Node.js 20+** (Node.js 22 recommended)
- **npm 10+**

### 1. Clone the repository & install dependencies

```bash
git clone <your-github-repo-url>
cd decision-twin-ai
npm install
```

### 2. Configure environment variables (optional for Offline Demo Mode)

Copy the template environment file:

```bash
cp .env.example .env
```

Edit `.env` and add your Gemini API key if you want to run **Live Gemini AI Mode**:

```env
GEMINI_API_KEY="your_gemini_api_key_here"
APP_URL="http://localhost:3000"
```

> **Note:** Never commit `.env` to version control (protected by `.gitignore`). No database credentials, Firebase config, or additional secrets are required. The application boots and runs fully in **Offline Demo Mode** even without `GEMINI_API_KEY`.

### 3. Start in development mode

```bash
npm run dev
```

The Express + Vite server runs on **`http://localhost:3000`**.

### 4. Type-check & build for production

```bash
npm run lint
npm run build
```

### 5. Run the production server

```bash
npm start
```

Open **`http://localhost:3000`** in your browser.

### 6. Optional Docker startup

```bash
docker build -t decision-twin-ai .
docker run -p 3000:3000 -e GEMINI_API_KEY="your_gemini_api_key_here" decision-twin-ai
```

To run the container in Offline Demo Mode without an API key:

```bash
docker run -p 3000:3000 decision-twin-ai
```

---

## Live AI Mode vs. Offline Demo Mode

### Offline Demo Mode
- Works immediately with zero API keys or external network calls.
- Displays a persistent **Offline Demo Mode Active** indicator so demonstration data is never mistaken for live Gemini output.
- Supports all three built-in enterprise sample cases, instant Scenario Lab stress sliders, DFI recalculation, Human Approval recording, and Decision Passport PDF/JSON/summary exports.

### Live Gemini AI Mode
- Requires a valid server-side `GEMINI_API_KEY` (verified via `GET /api/health` without exposing credentials).
- Executes **6 structured Gemini calls** per complete simulation:
  1. **4 sequential specialist agent calls** (`POST /api/agents/analyze`) with 750ms pacing to prevent concurrent API burst limits while streaming live per-agent progress.
  2. **1 independent adversarial cross-agent review** (`POST /api/adversarial-review`).
  3. **1 final synthesis & counterfactual scenario generation** (`POST /api/synthesize`).
- Every request uses strict Zod validation on both server and client, a 22-second per-attempt server timeout with real `AbortController` socket cancellation, at most 1 automatic retry for recoverable errors, and explicit HTTP `400 / 401 / 403 / 429 / 500 / 503 / 504` error messages.
- If any stage fails, all already-completed specialist agent reports are preserved, and the UI surfaces transparent recovery controls (**Retry Analysis**, **Cancel Analysis**, **Switch to Offline Demo**)—never silently substituting mock results for live AI calls.
- Scenario Lab slider adjustments execute deterministically in TypeScript and never invoke Gemini until the user explicitly clicks **Re-evaluate with AI**.

---

## Built-In Demonstration Cases

1. **Manufacturing Expansion** (`INR 50,00,000`, 6 months) — Evaluate factory floor expansion, equipment financing, vendor lead times, and workforce safety trade-offs.
2. **Enterprise AI Automation** (`INR 25,00,000`, 4 months) — Evaluate a 40% operational task automation rollout against a controlled 60-day pilot, legacy integration constraints, and client data-confidentiality conflicts.
3. **Rural Healthcare Expansion** (`INR 40,00,000`, 8 months, low risk tolerance) — Evaluate non-diagnostic AI-assisted telemedicine administration across 10 rural locations, balancing connectivity reliability, privacy verification, and community trust.

---

## Known Limitations

- Feasibility scores, counterfactual financial projections, and the Decision Fragility Index are **transparent decision-support heuristics**, not statistically calibrated predictive forecasts.
- Decision Twin AI does not provide regulated financial, legal, compliance, or clinical medical advice; uncertain statutory or regulatory obligations are explicitly flagged for qualified professional verification.
- History persistence is scoped to browser `localStorage` without user accounts or server-side database storage (by design for this hackathon MVP).
- Custom user scenarios run in Offline Demo Mode rely on deterministic heuristic templates rather than domain-tailored LLM reasoning.

---

## Future Roadmap (Post-MVP)

- Enterprise ERP, financial planning, and workflow connectors
- Historical decision outcome tracking and post-mortem calibration loops
- Organisation-specific private knowledge retrieval (RAG)
- Industry-specialised vertical specialist agent suites
- Multi-reviewer collaborative governance and role-based access control (RBAC)
- Sector-calibrated statistical fragility models
- Multilingual executive decision simulation

---

## Documentation Index

- [`ARCHITECTURE.md`](./ARCHITECTURE.md) — System architecture, Mermaid orchestration diagram, module map, and security controls.
- [`DTIP.md`](./DTIP.md) — Complete specification of the Decision Twin Intelligence Protocol (DTIP v1.0).
- [`.env.example`](./.env.example) — Safe environment variable template.
- [`Dockerfile`](./Dockerfile) — Production container build definition.
