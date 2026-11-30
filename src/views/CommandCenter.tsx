import {
  ArrowRight,
  Play,
  Plus,
  Scale,
  Settings2,
  ShieldCheck,
  Users,
  CheckCircle2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { calculateDfi } from '../shared/scoring.ts';
import { SAMPLE_CASES, type SampleCaseDefinition } from '../shared/sampleData.ts';
import { formatApprovalStatus, formatRecommendation } from '../shared/exportUtils.ts';
import {
  AGENT_METADATA,
  type DecisionSimulation,
  type ExecutionMode,
  type NavSection,
  type ServerHealth,
} from '../shared/types.ts';

interface CommandCenterProps {
  simulations: DecisionSimulation[];
  activeSimulation: DecisionSimulation | null;
  executionMode: ExecutionMode;
  serverHealth: ServerHealth;
  onStartNewDecision: () => void;
  onLoadSampleDemo: (sample: SampleCaseDefinition) => void;
  onEditSampleInForm: (sample: SampleCaseDefinition) => void;
  onSelectSimulation: (simId: string, destination?: NavSection) => void;
  onNavigate: (section: NavSection) => void;
}

const AGENT_ICONS = {
  financial: Scale,
  operational: Settings2,
  governance: ShieldCheck,
  human: Users,
};

export function CommandCenter({
  simulations,
  activeSimulation,
  executionMode,
  serverHealth,
  onStartNewDecision,
  onLoadSampleDemo,
  onEditSampleInForm,
  onSelectSimulation,
  onNavigate,
}: CommandCenterProps) {
  const totalSimulated = simulations.length;
  const completedSimulations = simulations.filter(
    (s) => s.synthesisStatus === 'completed' && s.synthesis !== null
  );
  const requiringReview = simulations.filter(
    (s) =>
      s.humanApproval.status === 'pending' ||
      s.humanApproval.status === 'further_review'
  ).length;

  const dfiScores = completedSimulations
    .map((s) =>
      s.synthesis ? calculateDfi(s.synthesis.dfiBaseInputs, s.scenarioControls).score : null
    )
    .filter((v): v is number => v !== null);

  const avgDfi =
    dfiScores.length > 0
      ? Math.round(dfiScores.reduce((acc, v) => acc + v, 0) / dfiScores.length)
      : null;

  const activeDfi =
    activeSimulation?.synthesis
      ? calculateDfi(
          activeSimulation.synthesis.dfiBaseInputs,
          activeSimulation.scenarioControls
        )
      : null;

  return (
    <div className="space-y-8">
      {/* Executive Header & Primary Action Anchor */}
      <section className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#D6B77C] font-medium">
            <span>Decision Twin Intelligence Protocol</span>
            <span className="text-[#2E3043]" aria-hidden="true">·</span>
            <span className="text-[#A0A3B5]">Enterprise Agentic Decision Intelligence</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#F2F0F7] tracking-tight">
            Simulate High-Impact Decisions Before Committing Capital
          </h1>
          <p className="text-sm sm:text-[15px] text-[#A0A3B5] leading-relaxed">
            Evaluate interconnected financial, operational, governance, and human consequences using four independent specialist agents, adversarial cross-examination, counterfactual scenarios, and the deterministic Decision Fragility Index.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartNewDecision}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7] transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Start New Decision</span>
          </button>
          <button
            type="button"
            onClick={() => onLoadSampleDemo(SAMPLE_CASES[0])}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#D6B77C] transition-colors whitespace-nowrap"
          >
            <Play className="w-4 h-4 text-[#D6B77C]" />
            <span>Load Demo</span>
          </button>
        </div>
      </section>

      {/* Four Real Derived Metrics (No Fabricated Telemetry) */}
      <section aria-label="Simulation Summary Metrics">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-5">
            <p className="text-xs text-[#A0A3B5]">Total Decisions Simulated</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-[#F2F0F7] tabular-nums">
              {totalSimulated}
            </p>
            <p className="mt-1 text-xs text-[#A0A3B5]">
              Derived from active workspace & local records
            </p>
          </div>

          <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-5">
            <p className="text-xs text-[#A0A3B5]">Completed Simulations</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-[#45C9A5] tabular-nums">
              {completedSimulations.length}
            </p>
            <p className="mt-1 text-xs text-[#A0A3B5]">
              Full 4-agent + adversarial + synthesis runs
            </p>
          </div>

          <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-5">
            <p className="text-xs text-[#A0A3B5]">Decisions Requiring Review</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-[#F5BC62] tabular-nums">
              {requiringReview}
            </p>
            <p className="mt-1 text-xs text-[#A0A3B5]">
              Pending human approval or further review
            </p>
          </div>

          <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-5">
            <p className="text-xs text-[#A0A3B5]">Average Decision Fragility</p>
            <p className="mt-2 font-mono text-3xl font-semibold text-[#D6B77C] tabular-nums">
              {avgDfi !== null ? `${avgDfi}/100` : '—'}
            </p>
            <p className="mt-1 text-xs text-[#A0A3B5]">
              Heuristic DFI across completed cases
            </p>
          </div>
        </div>
      </section>

      {/* Active Simulation Spotlight */}
      {activeSimulation && (
        <section className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#2E3043]">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#A0A3B5]">
                <span className="font-mono text-[#9B87F5]">{activeSimulation.id}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeSimulation.mode === 'live_ai'
                    ? 'Live Gemini AI'
                    : 'Offline Demonstration Dataset'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeSimulation.input.industry}</span>
              </div>
              <h2 className="font-display text-xl font-semibold text-[#F2F0F7]">
                Active Workspace: {activeSimulation.input.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('agent-arena')}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#9B87F5] transition-colors whitespace-nowrap"
              >
                Open Agent Arena
              </button>
              <button
                type="button"
                onClick={() => onNavigate('scenario-lab')}
                className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#9B87F5] transition-colors whitespace-nowrap"
              >
                Stress-Test in Scenario Lab
              </button>
              <button
                type="button"
                onClick={() => onNavigate('decision-passport')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#D6B77C] text-[#0D0E17] hover:bg-[#E2C995] transition-colors whitespace-nowrap"
              >
                <span>View Passport</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-2">
              <p className="text-xs font-medium text-[#A0A3B5]">
                Synthesised Recommendation
              </p>
              <p className="text-base font-semibold text-[#F2F0F7]">
                {formatRecommendation(activeSimulation.synthesis?.recommendedDecision)}
                {activeSimulation.synthesis?.recommendedAlternative && (
                  <span className="text-sm font-normal text-[#A0A3B5]">
                    {' '}
                    — Preferred Path:{' '}
                    <span className="text-[#D6B77C] capitalize">
                      {activeSimulation.synthesis.recommendedAlternative} Implementation
                    </span>
                  </span>
                )}
              </p>
              <p className="text-sm text-[#A0A3B5] leading-relaxed">
                {activeSimulation.synthesis?.executiveSummary ??
                  'Simulation in progress or incomplete. Inspect Agent Arena for details.'}
              </p>
            </div>

            <div className="flex flex-col justify-between gap-3 md:border-l md:border-[#2E3043] md:pl-6">
              <div>
                <p className="text-xs text-[#A0A3B5]">Decision Fragility Index (DFI)</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="font-mono text-2xl font-semibold text-[#F2F0F7] tabular-nums">
                    {activeDfi ? `${activeDfi.score}/100` : '—'}
                  </span>
                  {activeDfi && (
                    <span
                      className={`text-xs font-semibold ${
                        activeDfi.classification === 'Resilient'
                          ? 'text-[#45C9A5]'
                          : activeDfi.classification === 'Manageable'
                          ? 'text-[#D6B77C]'
                          : activeDfi.classification === 'Fragile'
                          ? 'text-[#F5BC62]'
                          : 'text-[#F08080]'
                      }`}
                    >
                      {activeDfi.classification}
                    </span>
                  )}
                </div>
              </div>
              <div>
                <p className="text-xs text-[#A0A3B5]">Human Governance Status</p>
                <p className="mt-1 text-sm font-medium text-[#F2F0F7]">
                  {formatApprovalStatus(activeSimulation.humanApproval.status)}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Quick-Start Sample Decisions + Agent Availability */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Built-in Sample Decisions */}
        <section className="xl:col-span-2 bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
                Quick-Start Sample Decisions
              </h2>
              <p className="text-xs text-[#A0A3B5] mt-0.5">
                Preloaded editable enterprise scenarios available immediately in Offline Demo Mode or Live Gemini AI.
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#2E3043]">
            {SAMPLE_CASES.map((sample) => (
              <div
                key={sample.id}
                className="py-4 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A0A3B5]">
                    <span className="text-[#D6B77C] font-medium">{sample.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{sample.input.availableBudget}</span>
                    <span aria-hidden="true">·</span>
                    <span>{sample.input.implementationTimeline}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-[#F2F0F7]">
                    {sample.shortTitle}: {sample.input.title}
                  </h3>
                  <p className="text-xs text-[#A0A3B5] line-clamp-2 leading-relaxed">
                    {sample.input.proposedAction}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onEditSampleInForm(sample)}
                    className="px-3 py-2 rounded-lg text-xs font-medium text-[#F2F0F7] bg-[#202233] border border-[#2E3043] hover:border-[#9B87F5] transition-colors whitespace-nowrap"
                  >
                    Edit & Run
                  </button>
                  <button
                    type="button"
                    onClick={() => onLoadSampleDemo(sample)}
                    className="px-3 py-2 rounded-lg text-xs font-semibold text-[#0D0E17] bg-[#9B87F5] hover:bg-[#AD9BF7] transition-colors whitespace-nowrap"
                  >
                    Load Demo
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Agent Availability Panel */}
        <section className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
              Specialist Agent Availability
            </h2>
            <p className="text-xs text-[#A0A3B5] mt-0.5">
              {executionMode === 'live_ai'
                ? serverHealth.liveAiConfigured
                  ? `Connected via server-side Gemini (${serverHealth.model})`
                  : 'Live AI selected — server API key unavailable'
                : 'Offline Demo datasets ready for immediate simulation'}
            </p>
          </div>

          <div className="space-y-4">
            {(['financial', 'operational', 'governance', 'human'] as const).map((role) => {
              const meta = AGENT_METADATA[role];
              const Icon = AGENT_ICONS[role];
              const isReady =
                executionMode === 'offline_demo' || serverHealth.liveAiConfigured;

              return (
                <div
                  key={role}
                  className="flex items-start justify-between gap-3 pb-3 border-b border-[#2E3043]/70 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-[#202233] border border-[#2E3043] shrink-0">
                      <Icon className="w-4 h-4" style={{ color: meta.accentColor }} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[#F2F0F7] truncate">
                        {meta.name}
                      </p>
                      <p className="text-xs text-[#A0A3B5] mt-0.5 leading-snug">
                        {meta.focus}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 flex items-center gap-1 text-xs font-medium">
                    {isReady ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#45C9A5]" />
                        <span className="text-[#45C9A5]">Ready</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-3.5 h-3.5 text-[#F5BC62]" />
                        <span className="text-[#F5BC62]">Key Needed</span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent Decision Simulations Table */}
      <section className="bg-[#171925] border border-[#2E3043] rounded-xl overflow-hidden">
        <div className="p-6 flex items-center justify-between gap-4 border-b border-[#2E3043]">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
              Recent Decision Simulations
            </h2>
            <p className="text-xs text-[#A0A3B5] mt-0.5">
              Select any record to reopen its Agent Arena, Scenario Lab, or Decision Passport.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('decision-history')}
            className="text-xs font-medium text-[#9B87F5] hover:text-[#F2F0F7] whitespace-nowrap"
          >
            Manage History
          </button>
        </div>

        {simulations.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <Clock className="w-6 h-6 text-[#A0A3B5] mx-auto" />
            <p className="text-sm text-[#F2F0F7] font-medium">No simulations recorded yet</p>
            <p className="text-xs text-[#A0A3B5]">
              Load a sample demonstration case or submit a new decision to begin.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#2E3043] text-xs text-[#A0A3B5] bg-[#0D0E17]/40">
                  <th className="py-3 px-6 font-medium">Decision</th>
                  <th className="py-3 px-4 font-medium">Mode</th>
                  <th className="py-3 px-4 font-medium">Recommendation</th>
                  <th className="py-3 px-4 font-medium text-right">DFI Score</th>
                  <th className="py-3 px-4 font-medium">Approval</th>
                  <th className="py-3 px-6 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E3043]">
                {simulations.slice(0, 6).map((sim) => {
                  const dfi = sim.synthesis
                    ? calculateDfi(sim.synthesis.dfiBaseInputs, sim.scenarioControls)
                    : null;
                  return (
                    <tr
                      key={sim.id}
                      className="hover:bg-[#202233]/60 transition-colors"
                    >
                      <td className="py-3.5 px-6">
                        <p className="font-medium text-[#F2F0F7]">{sim.input.title}</p>
                        <p className="text-xs text-[#A0A3B5] mt-0.5">
                          <span className="font-mono">{sim.id}</span> · {sim.input.availableBudget}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#A0A3B5] whitespace-nowrap">
                        {sim.mode === 'live_ai' ? 'Live AI' : 'Offline Demo'}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-[#F2F0F7] whitespace-nowrap">
                        {formatRecommendation(sim.synthesis?.recommendedDecision)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        {dfi ? (
                          <span
                            className={
                              dfi.score <= 25
                                ? 'text-[#45C9A5]'
                                : dfi.score <= 50
                                ? 'text-[#D6B77C]'
                                : dfi.score <= 75
                                ? 'text-[#F5BC62]'
                                : 'text-[#F08080]'
                            }
                          >
                            {dfi.score} ({dfi.classification})
                          </span>
                        ) : (
                          <span className="text-[#A0A3B5]">—</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#A0A3B5] whitespace-nowrap">
                        {formatApprovalStatus(sim.humanApproval.status)}
                      </td>
                      <td className="py-3.5 px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectSimulation(sim.id, 'decision-passport')}
                          className="text-xs font-medium text-[#9B87F5] hover:text-[#F2F0F7]"
                        >
                          Open Passport
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
