import { useState, type ComponentType, type CSSProperties } from 'react';
import {
  Scale,
  Settings2,
  ShieldCheck,
  Users,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
  Swords,
  ArrowRight,
  WifiOff,
  Square,
} from 'lucide-react';
import { formatRecommendation } from '../shared/exportUtils.ts';
import {
  AGENT_METADATA,
  type AgentRole,
  type AgentStatus,
  type DecisionSimulation,
  type NavSection,
} from '../shared/types.ts';

interface AgentArenaProps {
  simulation: DecisionSimulation | null;
  isSimulating: boolean;
  onCancelSimulation: () => void;
  onRetryIncomplete: () => void;
  onRetryAgent: (role: AgentRole) => void;
  onRetryAdversarial: () => void;
  onRetrySynthesis: () => void;
  onSwitchToOfflineDemo: () => void;
  onNavigate: (section: NavSection) => void;
}

const AGENT_ICONS: Record<
  AgentRole,
  ComponentType<{ className?: string; style?: CSSProperties }>
> = {
  financial: Scale,
  operational: Settings2,
  governance: ShieldCheck,
  human: Users,
};

function safeList<T>(val: T[] | null | undefined): T[] {
  return Array.isArray(val) ? val : [];
}

function StatusLabel({ status }: { status: AgentStatus }) {
  switch (status) {
    case 'waiting':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs text-[#A0A3B5]">
          <Clock className="w-3.5 h-3.5" />
          Waiting
        </span>
      );
    case 'analyzing':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs text-[#9B87F5] font-medium">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Analysing
        </span>
      );
    case 'completed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs text-[#45C9A5] font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" />
          Completed
        </span>
      );
    case 'failed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs text-[#F08080] font-medium">
          <XCircle className="w-3.5 h-3.5" />
          Failed
        </span>
      );
  }
}

function severityColor(sev: string | undefined): string {
  if (sev === 'critical') return 'text-[#F08080]';
  if (sev === 'high') return 'text-[#F5BC62]';
  if (sev === 'medium') return 'text-[#D6B77C]';
  return 'text-[#45C9A5]';
}

export function AgentArena({
  simulation,
  isSimulating,
  onCancelSimulation,
  onRetryIncomplete,
  onRetryAgent,
  onRetryAdversarial,
  onRetrySynthesis,
  onSwitchToOfflineDemo,
  onNavigate,
}: AgentArenaProps) {
  const [expandedEvidence, setExpandedEvidence] = useState<Record<string, boolean>>({});

  if (!simulation) {
    return (
      <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-10 text-center space-y-4">
        <Users className="w-8 h-8 text-[#9B87F5] mx-auto" />
        <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
          No Active Decision Simulation
        </h2>
        <p className="text-sm text-[#A0A3B5] max-w-md mx-auto">
          Start a new decision or load one of the built-in demonstration cases to observe four independent specialist agents and adversarial review.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('new-decision')}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7]"
        >
          Create Decision
        </button>
      </div>
    );
  }

  const agentSlots = (['financial', 'operational', 'governance', 'human'] as AgentRole[]).map(
    (role) =>
      simulation.agents?.[role] ?? {
        role,
        displayName: AGENT_METADATA[role].name,
        status: 'waiting' as AgentStatus,
        analysis: null,
        error: null,
      }
  );

  const completedAgentsCount = agentSlots.filter((a) => a.status === 'completed').length;
  const failedAgentsCount = agentSlots.filter((a) => a.status === 'failed').length;
  const analyzingAgentsCount = agentSlots.filter((a) => a.status === 'analyzing').length;
  const isActivelyRunning =
    isSimulating ||
    analyzingAgentsCount > 0 ||
    simulation.adversarialStatus === 'analyzing' ||
    simulation.synthesisStatus === 'analyzing';

  const anyFailure =
    failedAgentsCount > 0 ||
    simulation.adversarialStatus === 'failed' ||
    simulation.synthesisStatus === 'failed';

  const isIncomplete =
    !isActivelyRunning &&
    simulation.mode === 'live_ai' &&
    (completedAgentsCount < 4 ||
      simulation.adversarialStatus !== 'completed' ||
      simulation.synthesisStatus !== 'completed');

  const toggleEvidence = (role: string) => {
    setExpandedEvidence((prev) => ({ ...prev, [role]: !prev[role] }));
  };

  const adversarial = simulation.adversarialReview;
  const conflicts = safeList(adversarial?.conflicts);
  const unsupportedAssumptions = safeList(adversarial?.unsupportedAssumptions);
  const overlookedAndDeps = [
    ...safeList(adversarial?.overlookedRisks),
    ...safeList(adversarial?.ignoredDependencies),
  ];
  const infoToVerify = safeList(adversarial?.informationRequiringVerification);

  return (
    <div className="space-y-8">
      {/* Arena Header & Real Execution Pipeline Status */}
      <section className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A0A3B5]">
              <span className="font-mono text-[#9B87F5]">{simulation.id}</span>
              <span aria-hidden="true">·</span>
              <span>
                {simulation.mode === 'live_ai'
                  ? `Live Gemini AI (${simulation.modelUsed})`
                  : 'Offline Demo Mode (Pre-authored)'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {completedAgentsCount}/4 Specialist Agents Complete
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#F2F0F7]">
              Agent Arena: {simulation.input?.title ?? 'Untitled Decision'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isActivelyRunning && (
              <button
                type="button"
                onClick={onCancelSimulation}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#202233] text-[#F08080] border border-[#F08080]/50 hover:bg-[#F08080]/10 whitespace-nowrap"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Cancel Analysis</span>
              </button>
            )}
            {isIncomplete && (
              <button
                type="button"
                onClick={onRetryIncomplete}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7] whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Analysis</span>
              </button>
            )}
            {simulation.synthesis && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('scenario-lab')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#9B87F5] whitespace-nowrap"
                >
                  <span>Scenario Lab</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('decision-passport')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#D6B77C] text-[#0D0E17] hover:bg-[#E2C995] whitespace-nowrap"
                >
                  <span>Decision Passport</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Active Live Execution Progress Banner */}
        {isActivelyRunning && (
          <div
            role="status"
            aria-live="polite"
            className="p-4 rounded-lg bg-[#0D0E17] border border-[#9B87F5]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 text-xs sm:text-sm">
              <Loader2 className="w-4 h-4 text-[#9B87F5] animate-spin shrink-0" />
              <span className="text-[#F2F0F7]">
                {simulation.synthesisStatus === 'analyzing'
                  ? 'Running Stage 3/3: Generating Final Decision Synthesis & Counterfactual Scenarios...'
                  : simulation.adversarialStatus === 'analyzing'
                  ? 'Running Stage 2/3: Cross-examining specialist findings in Adversarial Review...'
                  : `Running Stage 1/3: Independent Specialist Agents (${completedAgentsCount}/4 completed)...`}
              </span>
            </div>
            <button
              type="button"
              onClick={onSwitchToOfflineDemo}
              className="text-xs font-medium text-[#D6B77C] hover:text-[#F2F0F7] underline underline-offset-4 whitespace-nowrap self-start sm:self-center"
            >
              Switch to Offline Demo
            </button>
          </div>
        )}

        {/* Real Pipeline Step Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#2E3043] text-xs">
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#0D0E17] border border-[#2E3043]">
            <span className="text-[#A0A3B5]">1. Specialist Agents</span>
            <span className="font-mono tabular-nums text-[#F2F0F7]">
              {completedAgentsCount}/4 Done
            </span>
          </div>
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#0D0E17] border border-[#2E3043]">
            <span className="text-[#A0A3B5]">2. Adversarial Cross-Review</span>
            <StatusLabel status={simulation.adversarialStatus ?? 'waiting'} />
          </div>
          <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#0D0E17] border border-[#2E3043]">
            <span className="text-[#A0A3B5]">3. Final Synthesis & Scenarios</span>
            <StatusLabel status={simulation.synthesisStatus ?? 'waiting'} />
          </div>
        </div>

        {/* Explicit Error Recovery Banner (Never Silently Substitutes Mock Data) */}
        {anyFailure && simulation.mode === 'live_ai' && (
          <div
            role="alert"
            className="p-4 rounded-lg bg-[#202233] border border-[#F08080]/60 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#F08080] shrink-0 mt-0.5" />
              <div className="space-y-1 text-xs">
                <p className="font-semibold text-[#F2F0F7]">
                  Incomplete Live AI Simulation — Completed agent responses are preserved
                </p>
                <p className="text-[#A0A3B5] leading-relaxed">
                  Decision Twin AI never silently substitutes mock results when live Gemini requests fail. Retry only the incomplete steps or explicitly switch to Offline Demo Mode.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onRetryIncomplete}
                disabled={isActivelyRunning}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7] disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Analysis</span>
              </button>
              <button
                type="button"
                onClick={onSwitchToOfflineDemo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#D6B77C] text-[#0D0E17] hover:bg-[#E2C995] whitespace-nowrap"
              >
                <WifiOff className="w-3.5 h-3.5" />
                <span>Switch to Offline Demo</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Four Independent Specialist Agent Cards */}
      <section aria-label="Specialist Agent Analyses" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
            Independent Specialist Assessments
          </h2>
          <p className="text-xs text-[#A0A3B5]">
            Feasibility scores (0–100) are heuristic decision-support assessments based strictly on supplied context.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {agentSlots.map((slot) => {
            const meta = AGENT_METADATA[slot.role];
            const Icon = AGENT_ICONS[slot.role];
            const a = slot.analysis;
            const isEvidenceOpen = Boolean(expandedEvidence[slot.role]);

            const keyFindings = safeList(a?.keyFindings);
            const riskItems = safeList(a?.riskItems);
            const assumptions = safeList(a?.identifiedAssumptions);
            const mitigations = safeList(a?.recommendedMitigations);
            const evidenceRefs = safeList(a?.evidenceReferences);
            const missingInfo = safeList(a?.missingInformation);
            const score = typeof a?.feasibilityScore === 'number' ? a.feasibilityScore : 0;

            return (
              <article
                key={slot.role}
                className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="p-2.5 rounded-lg bg-[#202233] border border-[#2E3043] shrink-0">
                        <Icon
                          className="w-5 h-5"
                          style={{ color: meta.accentColor }}
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-base font-semibold text-[#F2F0F7]">
                          {meta.name}
                        </h3>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <StatusLabel status={slot.status} />
                          {a && (
                            <>
                              <span className="text-[#2E3043]" aria-hidden="true">·</span>
                              <span className="text-xs font-medium text-[#D6B77C]">
                                {formatRecommendation(a.recommendation)}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {a && (
                      <div className="text-right shrink-0">
                        <p className="text-[11px] text-[#A0A3B5]">Feasibility</p>
                        <p className="font-mono text-2xl font-semibold text-[#F2F0F7] tabular-nums">
                          {score}
                          <span className="text-xs text-[#A0A3B5] font-normal">/100</span>
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Score Bar */}
                  {a && (
                    <div className="w-full h-1.5 bg-[#0D0E17] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.max(0, score))}%`,
                          backgroundColor: meta.accentColor,
                        }}
                      />
                    </div>
                  )}

                  {/* Waiting / Analysing / Failed States */}
                  {slot.status === 'waiting' && (
                    <p className="text-sm text-[#A0A3B5] py-6">
                      Queued for independent specialist evaluation.
                    </p>
                  )}

                  {slot.status === 'analyzing' && (
                    <div className="py-6 space-y-3">
                      <div className="h-3 bg-[#202233] rounded w-3/4 animate-pulse" />
                      <div className="h-3 bg-[#202233] rounded w-full animate-pulse" />
                      <div className="h-3 bg-[#202233] rounded w-5/6 animate-pulse" />
                      <p className="text-xs text-[#9B87F5]">
                        Running real server-side Gemini specialist evaluation...
                      </p>
                    </div>
                  )}

                  {slot.status === 'failed' && (
                    <div className="p-4 rounded-lg bg-[#0D0E17] border border-[#F08080]/50 space-y-3">
                      <p className="text-sm font-medium text-[#F08080]">
                        {slot.error ?? 'Specialist agent call failed.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRetryAgent(slot.role)}
                        disabled={isActivelyRunning}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#9B87F5] disabled:opacity-50"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Retry {meta.shortName} Agent</span>
                      </button>
                    </div>
                  )}

                  {/* Completed Agent Details */}
                  {a && (
                    <div className="space-y-4">
                      <p className="text-sm text-[#F2F0F7]/90 leading-relaxed">
                        {a.summary || 'Summary unavailable.'}
                      </p>

                      {keyFindings.length > 0 && (
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-semibold text-[#A0A3B5]">
                            Key Findings
                          </h4>
                          <ul className="space-y-1.5 text-xs sm:text-[13px] text-[#F2F0F7]/90 leading-relaxed">
                            {keyFindings.map((item, idx) => (
                              <li key={idx} className="flex items-start gap-2">
                                <span className="text-[#9B87F5] mt-1">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {riskItems.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-[#2E3043]/70">
                          <h4 className="text-xs font-semibold text-[#A0A3B5]">
                            Identified Risks
                          </h4>
                          <div className="space-y-2">
                            {riskItems.map((risk, idx) => (
                              <div
                                key={idx}
                                className="p-3 rounded-lg bg-[#0D0E17]/70 border border-[#2E3043] space-y-1"
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                  <span className="font-semibold text-[#F2F0F7]">
                                    {risk?.title ?? 'Identified Risk'}
                                  </span>
                                  <span className="font-mono text-[11px] text-[#A0A3B5]">
                                    Severity:{' '}
                                    <span
                                      className={`capitalize font-semibold ${severityColor(
                                        risk?.severity
                                      )}`}
                                    >
                                      {risk?.severity ?? 'medium'}
                                    </span>{' '}
                                    · Likelihood:{' '}
                                    <span className="capitalize text-[#F2F0F7]">
                                      {risk?.likelihood ?? 'medium'}
                                    </span>
                                  </span>
                                </div>
                                <p className="text-xs text-[#A0A3B5] leading-relaxed">
                                  {risk?.description ?? ''}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#2E3043]/70">
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-semibold text-[#A0A3B5]">
                            Key Assumptions
                          </h4>
                          <ul className="space-y-1 text-xs text-[#A0A3B5] leading-relaxed">
                            {assumptions.length > 0 ? (
                              assumptions.map((item, idx) => (
                                <li key={idx}>– {item}</li>
                              ))
                            ) : (
                              <li>No assumptions listed.</li>
                            )}
                          </ul>
                        </div>
                        <div className="space-y-1.5">
                          <h4 className="text-xs font-semibold text-[#A0A3B5]">
                            Recommended Actions
                          </h4>
                          <ul className="space-y-1 text-xs text-[#45C9A5]/90 leading-relaxed">
                            {mitigations.length > 0 ? (
                              mitigations.map((item, idx) => (
                                <li key={idx}>– {item}</li>
                              ))
                            ) : (
                              <li>No specific mitigations listed.</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Expandable Evidence & Missing Information Drawer */}
                {a && (
                  <div className="pt-3 border-t border-[#2E3043]">
                    <button
                      type="button"
                      onClick={() => toggleEvidence(slot.role)}
                      aria-expanded={isEvidenceOpen}
                      className="w-full flex items-center justify-between text-xs font-medium text-[#9B87F5] hover:text-[#F2F0F7] py-1"
                    >
                      <span>
                        Supporting Evidence ({evidenceRefs.length}) & Information Gaps ({missingInfo.length})
                      </span>
                      {isEvidenceOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {isEvidenceOpen && (
                      <div className="mt-3 space-y-3 text-xs">
                        <div>
                          <p className="font-semibold text-[#D6B77C] mb-1">
                            Input Evidence References
                          </p>
                          <ul className="space-y-1 text-[#A0A3B5]">
                            {evidenceRefs.length > 0 ? (
                              evidenceRefs.map((ref, idx) => (
                                <li key={idx}>• {ref}</li>
                              ))
                            ) : (
                              <li>No direct evidence citations listed.</li>
                            )}
                          </ul>
                        </div>
                        <div>
                          <p className="font-semibold text-[#F5BC62] mb-1">
                            Missing Information Requiring Verification
                          </p>
                          <ul className="space-y-1 text-[#A0A3B5]">
                            {missingInfo.length > 0 ? (
                              missingInfo.map((gap, idx) => (
                                <li key={idx}>• {gap}</li>
                              ))
                            ) : (
                              <li>No critical information gaps flagged.</li>
                            )}
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* Cross-Agent Adversarial Review Engine Panel */}
      <section className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#2E3043]">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-lg bg-[#202233] border border-[#2E3043] shrink-0">
              <Swords className="w-5 h-5 text-[#F5BC62]" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
                Cross-Agent Adversarial Review
              </h2>
              <p className="text-xs text-[#A0A3B5] mt-0.5">
                Independent conflict matrix examining contradictions, unsupported assumptions, and hidden dependencies across specialist reports.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <StatusLabel status={simulation.adversarialStatus ?? 'waiting'} />
            {simulation.adversarialStatus === 'failed' && (
              <button
                type="button"
                onClick={onRetryAdversarial}
                disabled={isActivelyRunning}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#9B87F5] disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Review</span>
              </button>
            )}
          </div>
        </div>

        {simulation.adversarialStatus === 'waiting' && (
          <p className="text-sm text-[#A0A3B5] py-4">
            Waiting for all four specialist agent analyses to finish before starting independent adversarial cross-examination.
          </p>
        )}

        {simulation.adversarialStatus === 'analyzing' && (
          <div className="py-4 flex items-center gap-3 text-sm text-[#9B87F5]">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Cross-examining specialist findings for contradictions and unverified assumptions...</span>
          </div>
        )}

        {simulation.adversarialStatus === 'failed' && (
          <p className="text-sm text-[#F08080]">
            {simulation.adversarialError ?? 'Adversarial review call failed.'}
          </p>
        )}

        {adversarial && (
          <div className="space-y-6">
            <div className="p-4 rounded-lg bg-[#0D0E17] border border-[#2E3043] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#D6B77C]">
                  Adversarial Verdict
                </span>
                <span
                  className={`font-semibold ${
                    adversarial.consensusReached
                      ? 'text-[#45C9A5]'
                      : 'text-[#F5BC62]'
                  }`}
                >
                  {adversarial.consensusReached
                    ? 'Aligned Specialist Views'
                    : 'Unresolved Specialist Disagreement Detected'}
                </span>
              </div>
              <p className="text-sm text-[#F2F0F7]/90 leading-relaxed">
                {adversarial.overallTensionSummary}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-[#F2F0F7]">
                Structured Conflict Matrix ({conflicts.length})
              </h3>
              {conflicts.length === 0 ? (
                <p className="text-xs text-[#A0A3B5]">
                  No direct cross-agent conflicts reported.
                </p>
              ) : (
                <div className="space-y-3">
                  {conflicts.map((conflict, cIdx) => {
                    const involved = safeList(conflict?.agentsInvolved);
                    const findings = safeList(conflict?.supportingAgentFindings);
                    return (
                      <div
                        key={conflict?.id || `conflict-${cIdx}`}
                        className="p-4 rounded-lg bg-[#202233]/70 border border-[#2E3043] space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-[#D6B77C]">
                            {involved.length > 0 ? involved.join(' vs ') : 'Cross-Agent Conflict'}
                          </span>
                          <span
                            className={`font-mono font-semibold uppercase ${severityColor(
                              conflict?.severity
                            )}`}
                          >
                            {conflict?.severity ?? 'medium'} severity
                          </span>
                        </div>
                        <p className="text-sm font-medium text-[#F2F0F7] leading-relaxed">
                          {conflict?.conflictDescription ?? ''}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#2E3043] text-xs">
                          <div>
                            <p className="text-[#A0A3B5] font-semibold mb-1">
                              Supporting Agent Findings
                            </p>
                            <ul className="space-y-1 text-[#A0A3B5]">
                              {findings.map((f, idx) => (
                                <li key={idx}>• {f}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-[#45C9A5] font-semibold mb-1">
                              Proposed Mitigation / Resolution
                            </p>
                            <p className="text-[#F2F0F7]/90 leading-relaxed">
                              {conflict?.proposedResolution ?? ''}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-3 border-t border-[#2E3043] text-xs">
              <div className="space-y-2">
                <h4 className="font-semibold text-[#F5BC62]">
                  Unsupported Assumptions
                </h4>
                <ul className="space-y-1.5 text-[#A0A3B5] leading-relaxed">
                  {unsupportedAssumptions.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-[#F08080]">
                  Overlooked Risks & Dependencies
                </h4>
                <ul className="space-y-1.5 text-[#A0A3B5] leading-relaxed">
                  {overlookedAndDeps.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
              <div className="space-y-2">
                <h4 className="font-semibold text-[#9B87F5]">
                  Information Requiring Verification
                </h4>
                <ul className="space-y-1.5 text-[#A0A3B5] leading-relaxed">
                  {infoToVerify.map((item, i) => (
                    <li key={i}>• {item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {simulation.synthesisStatus === 'failed' && (
          <div className="p-4 rounded-lg bg-[#0D0E17] border border-[#F08080]/60 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="text-[#F08080]">
              Final Decision Synthesis failed: {simulation.synthesisError}
            </span>
            <button
              type="button"
              onClick={onRetrySynthesis}
              disabled={isActivelyRunning}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#9B87F5] disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Synthesis</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
