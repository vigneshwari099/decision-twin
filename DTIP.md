# Decision Twin Intelligence Protocol (DTIP v1.0)

**Product:** Decision Twin AI — *Simulate Before You Decide.*  
**Author / Team:** INNOVEXERA (*INNOVATE. AUTOMATE. ELEVATE.*)  
**Hackathon:** Hack2Skill BUILD 2036 — *Applied AI & Agentic Intelligence*  
**Live Demo:** [https://decision-twin.ai.studio/](https://decision-twin.ai.studio/)

---

## Purpose

The **Decision Twin Intelligence Protocol (DTIP v1.0)** defines a transparent, auditable, 8-stage multi-agent decision simulation lifecycle. Instead of relying on a single monolithic prompt or opaque autonomous execution, DTIP decomposes strategic decisions into independent domain perspectives, forces adversarial cross-examination, quantifies fragility deterministically, and requires explicit human approval before a Decision Passport is finalized.

---

## The 8 Stages of DTIP v1.0

### Stage 1 — Decision Context Ingestion
Captures a structured 12-field decision specification validated by `DecisionInputSchema` (`src/shared/types.ts`):
- Decision title, industry, organisation size, business context, proposed action, primary objective
- Available budget, implementation timeline, known constraints, key assumptions, stakeholders affected, risk tolerance (`low` | `moderate` | `high`)
- Optional plain-text supporting evidence (`.txt`, `.md`, `.csv`, `.json`), sanitized and never persisted to `localStorage`

### Stage 2 — Independent Specialist Agent Analysis
Executes four domain-isolated evaluations via `POST /api/agents/analyze`, each with its own system charter and zero cross-contamination during initial analysis:

| Specialist Agent | Domain Charter |
| :--- | :--- |
| **Financial Intelligence Agent** | Budget feasibility, capital adequacy, hidden recurring OpEx, cash-flow buffers, payback lag, and downside financial exposure |
| **Operational Intelligence Agent** | Execution sequencing, talent/capacity bottlenecks, legacy integration complexity, vendor lead times, and continuity risk |
| **Governance & Compliance Agent** | Legal/regulatory awareness (without inventing citations), data privacy, information security, contractual obligations, and auditability |
| **Human & Societal Impact Agent** | Workforce transition/reskilling, workload sustainability, customer trust, accessibility, equity, and community impact |

Each agent returns a Zod-validated `AgentAnalysis` record containing:
- `feasibilityScore` (`0–100` heuristic score)
- `recommendation` (`proceed` | `proceed_with_conditions` | `defer` | `reject`)
- `summary`, `keyFindings`, `evidenceReferences`, `identifiedAssumptions`, `missingInformation`, structured `riskItems` (`severity` + `likelihood`), and `recommendedMitigations`

### Stage 3 — Evidence & Assumption Mapping
Every specialist output explicitly separates:
- **Evidence References** grounded in user-provided context or uploaded documents
- **Identified Assumptions** that must hold true for the plan to succeed
- **Missing Information** that introduces uncertainty and directly elevates the `evidenceGap` component of the Decision Fragility Index

### Stage 4 — Adversarial Cross-Agent Review
Once all four specialist reports are available, `POST /api/adversarial-review` runs an independent adversarial critic that cross-examines the four reports to surface:
- `conflicts`: concrete inter-agent disagreements with `agentsInvolved`, `conflictDescription`, `supportingAgentFindings`, `severity`, and `proposedResolution`
- `unsupportedAssumptions`: assumptions treated as facts without backing evidence
- `overlookedRisks` & `ignoredDependencies`
- `informationRequiringVerification`: concrete questions requiring human or professional verification
- `consensusReached`: strictly `false` whenever agents issue conflicting recommendations or unresolved `high` / `critical` conflicts remain (DTIP prohibits fabricated consensus)

### Stage 5 — Counterfactual Scenario Comparison
`POST /api/synthesize` generates three structured counterfactual trajectories and three execution alternatives:
- **Counterfactual Scenarios**: `optimistic`, `baseline`, `adverse` (each detailing explicit assumptions, estimated cost impact, operational outcome, major risks, stakeholder impact, and recommended action)
- **Decision Alternatives**: `immediate` (full rollout), `phased` (controlled pilot / staged gate), and `defer` (hold pending verification), each rated for `fitForCurrentContext` (`strong` | `moderate` | `weak`)

In **Scenario Lab**, users can adjust four live stress levers deterministically in TypeScript without triggering extra LLM calls:
- Budget Overrun (`0%` to `+60%`)
- Revenue / Benefit Shortfall (`0%` to `-50%`)
- Implementation Delay (`0` to `+12` months)
- Risk Tolerance (`low` | `moderate` | `high`)

### Stage 6 — Decision Fragility Index (DFI) Calculation
DFI is calculated transparently and deterministically in `src/shared/scoring.ts`:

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

| DFI Score | Band | Decision Guidance |
| :--- | :--- | :--- |
| `0–25` | **Resilient** | Low structural sensitivity under tested stress parameters |
| `26–50` | **Manageable** | Moderate exposure; proceed with standard risk monitoring |
| `51–75` | **Fragile** | Material cross-domain sensitivity; require staged gates and pre-conditions |
| `76–100` | **Critical** | High probability of adverse failure; defer or redesign before commitment |

### Stage 7 — Final Decision Synthesis
Synthesises all four agent reports and the adversarial review into a single executive package (`DecisionSynthesisSchema`):
- `recommendedDecision` & `recommendedAlternative`
- `executiveSummary` & `overallFeasibility`
- `keyReasons`, `majorUnresolvedRisks`, `conditionsRequired`, `informationRequiringVerification`
- `prioritisedActionPlan` (`P0`, `P1`, `P2` items with owner and timeframe)

Unconditional `proceed` is explicitly disallowed when critical verification items are unresolved or high-severity conflicts remain.

### Stage 8 — Human Approval & Decision Passport Generation
DTIP enforces **human-in-the-loop accountability**:
- A human reviewer records a local decision status (`Accept`, `Request Further Review`, or `Reject`) with optional reviewer notes and timestamp.
- The **Decision Passport** compiles metadata, DTIP protocol version, execution mode (`Live AI` vs `Offline Demo`), model identifier, DFI breakdown, specialist summaries, conflict matrix, pre-conditions, action plan, and approval status into:
  - Printable PDF layout (`@media print`)
  - Structured JSON export
  - Clipboard-ready Executive Summary

---

## Epistemic & Security Guardrails

1. **No Autonomous Execution**: DTIP provides structured decision intelligence only; it never triggers external payments, deployments, or real-world actions.
2. **No Silent Mock Fallback**: Live AI errors are surfaced transparently with exact recovery actions (`Retry Analysis`, `Cancel Analysis`, `Switch to Offline Demo`) and never silently replaced with offline data.
3. **No Fabricated Legal/Medical Authority**: Governance and Human agents explicitly flag uncertain statutory, regulatory, or clinical obligations for qualified human counsel.
4. **Untrusted Data Isolation**: User context and uploaded text are wrapped in `<UNTRUSTED_DECISION_CONTEXT>` / `<UNTRUSTED_SUPPORTING_EVIDENCE>` delimiters and verified through dual server + client Zod schemas.
