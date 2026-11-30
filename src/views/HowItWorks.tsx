import { ArrowRight } from 'lucide-react';
import type { NavSection } from '../shared/types.ts';

interface HowItWorksProps {
  onNavigate: (section: NavSection) => void;
}

const DTIP_STAGES = [
  {
    num: '01',
    title: 'Decision Context Ingestion',
    detail:
      'Captures structured business context, capital budget, timeline, constraints, key assumptions, stakeholders, risk tolerance, and optional plain-text evidence treated strictly as untrusted data.',
  },
  {
    num: '02',
    title: 'Independent Specialist Agent Analysis',
    detail:
      'Runs four genuinely independent parallel specialist calls (Financial, Operational, Governance & Compliance, Human & Societal Impact) using distinct system instructions.',
  },
  {
    num: '03',
    title: 'Evidence & Assumption Mapping',
    detail:
      'Each agent cites exact inputs from the user brief, flags hidden assumptions, and explicitly surfaces missing information rather than inventing external facts or laws.',
  },
  {
    num: '04',
    title: 'Adversarial Cross-Agent Review',
    detail:
      'A separate fifth call cross-examines all four specialist reports to uncover conflicting priorities, unsupported assumptions, ignored dependencies, and contradictions between financial and human outcomes.',
  },
  {
    num: '05',
    title: 'Counterfactual Scenario Comparison',
    detail:
      'Evaluates Optimistic, Baseline, and Adverse trajectories alongside three strategic paths (Immediate, Phased, Defer) plus instant deterministic stress-testing sliders.',
  },
  {
    num: '06',
    title: 'Decision Fragility Index (DFI)',
    detail:
      'Computes a transparent deterministic weighted heuristic (30% Financial Stress, 25% Operational Risk, 20% Cross-Agent Conflict, 15% Evidence Gap, 10% Stakeholder Risk) clamped between 0 and 100.',
  },
  {
    num: '07',
    title: 'Final Decision Synthesis',
    detail:
      'Synthesises agent findings and adversarial conflicts into an executive recommendation without hiding disagreement or issuing unconditional approvals when critical data is missing.',
  },
  {
    num: '08',
    title: 'Human Approval & Decision Passport',
    detail:
      'Executive stakeholders review, record approval status locally (never triggering autonomous real-world execution), and export a printable PDF or structured JSON Decision Passport.',
  },
];

export function HowItWorks({ onNavigate }: HowItWorksProps) {
  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <section className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 lg:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#D6B77C] font-medium">
          <span>INNOVEXERA · INNOVATE. AUTOMATE. ELEVATE.</span>
          <span className="text-[#2E3043]" aria-hidden="true">·</span>
          <span className="text-[#A0A3B5]">Hack2Skill BUILD 2036 · Applied AI & Agentic Intelligence</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2F0F7]">
          How Decision Twin AI Works
        </h1>
        <p className="text-sm sm:text-[15px] text-[#A0A3B5] leading-relaxed max-w-3xl">
          Traditional BI dashboards explain past performance, while single-prompt chatbots can overlook conflicting organisational priorities. Decision Twin AI implements the <strong className="text-[#F2F0F7]">Decision Twin Intelligence Protocol (DTIP)</strong> to simulate multi-dimensional consequences transparently before leadership acts.
        </p>
      </section>

      {/* 8-Stage Protocol Breakdown */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
          The 8-Stage Decision Twin Intelligence Protocol (DTIP)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DTIP_STAGES.map((stage) => (
            <article
              key={stage.num}
              className="bg-[#171925] border border-[#2E3043] rounded-xl p-5 space-y-2"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs font-semibold text-[#D6B77C]">
                  {stage.num}.
                </span>
                <h3 className="font-display text-sm sm:text-base font-semibold text-[#F2F0F7]">
                  {stage.title}
                </h3>
              </div>
              <p className="text-xs sm:text-[13px] text-[#A0A3B5] leading-relaxed">
                {stage.detail}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Architecture & Safeguards */}
      <section className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
          Engineering Transparency & Reliability Guarantees
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs sm:text-sm">
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[#9B87F5]">6-Call Bounded Orchestration</h3>
            <p className="text-[#A0A3B5] leading-relaxed">
              Live AI runs execute four parallel specialist calls, one adversarial cross-review, and one synthesis call—no unbounded recursive loops and zero API calls during Scenario Lab slider adjustments.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[#D6B77C]">Strict Live vs. Offline Separation</h3>
            <p className="text-[#A0A3B5] leading-relaxed">
              Offline Demo Mode runs without an API key using clearly labelled pre-authored datasets. Failed Live AI calls are surfaced honestly with individual retry controls and never silently replaced with mock data.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-semibold text-[#45C9A5]">Server-Side Security Boundaries</h3>
            <p className="text-[#A0A3B5] leading-relaxed">
              Gemini API keys remain strictly server-side, user inputs are Zod-validated with size caps, uploaded documents are delimited as untrusted data, and outputs are schema-verified.
            </p>
          </div>
        </div>
      </section>

      {/* Product Vision, Proposed Business Model & Future Roadmap */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
              Product Vision & Proposed Commercial Model
            </h2>
            <p className="text-xs text-[#D6B77C] mt-1">
              Note: Commercial tiers below are proposed future business models, not existing revenue.
            </p>
          </div>

          <div className="space-y-2 text-xs sm:text-sm">
            <h3 className="font-semibold text-[#F2F0F7]">Target Customers</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[#A0A3B5]">
              <li>• Small & Medium Enterprises (SMEs)</li>
              <li>• Enterprise leadership teams</li>
              <li>• Management consulting organisations</li>
              <li>• Startup founders & boards</li>
              <li>• Manufacturing & industrial operators</li>
              <li>• Government planning departments</li>
            </ul>
          </div>

          <div className="space-y-2 text-xs sm:text-sm pt-3 border-t border-[#2E3043]">
            <h3 className="font-semibold text-[#F2F0F7]">Proposed Monetisation Pathways</h3>
            <ul className="space-y-1.5 text-[#A0A3B5]">
              <li>• <strong className="text-[#F2F0F7]">Individual Professional Subscriptions:</strong> Single-strategist decision simulations and PDF/JSON passports.</li>
              <li>• <strong className="text-[#F2F0F7]">SME Team Subscriptions:</strong> Shared workspaces, multi-reviewer governance sign-offs, and history archiving.</li>
              <li>• <strong className="text-[#F2F0F7]">Enterprise Licensing:</strong> Private deployment, custom industry agents, and audit compliance controls.</li>
              <li>• <strong className="text-[#F2F0F7]">Decision Intelligence API Access:</strong> Programmatic DTIP orchestration embedded into ERP and planning suites.</li>
            </ul>
          </div>
        </div>

        <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
                Post-MVP Development Roadmap
              </h2>
              <p className="text-xs text-[#A0A3B5] mt-1">
                Planned next-phase capabilities deliberately excluded from this focused hackathon MVP:
              </p>
            </div>

            <ul className="space-y-2 text-xs sm:text-sm text-[#A0A3B5]">
              <li>• Enterprise ERP, CRM, and financial-planning system integrations</li>
              <li>• Historical decision outcome tracking & post-mortem variance calibration</li>
              <li>• Organisation-specific private knowledge retrieval (RAG over policy docs)</li>
              <li>• Industry-specialised vertical agent packs (manufacturing, healthcare, fintech)</li>
              <li>• Multi-stakeholder collaborative approval workflows & role-based access control</li>
              <li>• Statistically calibrated sector risk models beyond heuristic DFI</li>
              <li>• Multilingual decision analysis for regional enterprise & public planning</li>
              <li>• Enterprise governance, SSO, and regulatory audit logging</li>
            </ul>
          </div>

          <div className="pt-4 border-t border-[#2E3043] flex justify-end">
            <button
              type="button"
              onClick={() => onNavigate('new-decision')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7]"
            >
              <span>Run a Decision Simulation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
