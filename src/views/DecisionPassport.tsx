import { useState } from 'react';
import {
  Printer,
  Download,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  XCircle,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';
import { DecisionTwinLogo } from '../components/Logo.tsx';
import { calculateDfi } from '../shared/scoring.ts';
import {
  buildExecutiveSummaryText,
  copyTextToClipboard,
  downloadPassportJson,
  formatApprovalStatus,
  formatRecommendation,
} from '../shared/exportUtils.ts';
import {
  type AgentRole,
  type DecisionSimulation,
  type HumanApprovalStatus,
  type NavSection,
} from '../shared/types.ts';

interface DecisionPassportProps {
  simulation: DecisionSimulation | null;
  onUpdateApproval: (status: HumanApprovalStatus, notes: string) => void;
  onNavigate: (section: NavSection) => void;
}

export function DecisionPassport({
  simulation,
  onUpdateApproval,
  onNavigate,
}: DecisionPassportProps) {
  const [copied, setCopied] = useState(false);
  const [notesDraft, setNotesDraft] = useState(
    simulation?.humanApproval?.reviewerNotes ?? ''
  );

  if (!simulation || !simulation.synthesis) {
    return (
      <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-10 text-center space-y-4">
        <FileCheck2 className="w-8 h-8 text-[#D6B77C] mx-auto" />
        <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
          No Completed Decision Passport Available
        </h2>
        <p className="text-sm text-[#A0A3B5] max-w-md mx-auto">
          Complete a decision simulation or load a demonstration case to generate an exportable Decision Passport.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('new-decision')}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7]"
        >
          Start New Decision
        </button>
      </div>
    );
  }

  const synthesis = simulation.synthesis;
  const dfi = calculateDfi(synthesis.dfiBaseInputs, simulation.scenarioControls);
  const agentList = (['financial', 'operational', 'governance', 'human'] as AgentRole[])
    .map((r) => simulation.agents[r])
    .filter((slot) => slot.analysis !== null);

  const handleCopySummary = async () => {
    const text = buildExecutiveSummaryText(simulation);
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadJson = () => {
    downloadPassportJson(simulation);
  };

  const handleApprovalAction = (status: HumanApprovalStatus) => {
    onUpdateApproval(status, notesDraft.trim());
  };

  return (
    <div className="space-y-6 max-w-5xl print-container">
      {/* Export Actions Bar (Hidden on Print) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#171925] border border-[#2E3043] rounded-xl p-4">
        <div>
          <h1 className="font-display text-lg font-semibold text-[#F2F0F7]">
            Executive Decision Passport
          </h1>
          <p className="text-xs text-[#A0A3B5]">
            Traceable governance dossier ready for board review, PDF printing, or JSON archiving.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#9B87F5] transition-colors whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#45C9A5]" />
                <span className="text-[#45C9A5]">Summary Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#9B87F5]" />
                <span>Copy Executive Summary</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#D6B77C] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#D6B77C]" />
            <span>Download JSON</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7] transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Human Governance Approval Control Panel (Hidden on Print, status displayed inside Passport) */}
      <section className="no-print bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#2E3043]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#D6B77C]" />
            <div>
              <h2 className="font-display text-base font-semibold text-[#F2F0F7]">
                Human Approval Workflow
              </h2>
              <p className="text-xs text-[#A0A3B5]">
                Decision Twin AI never executes actions autonomously. Your selection updates only this local decision record.
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#D6B77C] whitespace-nowrap">
            {formatApprovalStatus(simulation.humanApproval.status)}
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="reviewer-notes"
              className="block text-xs font-medium text-[#A0A3B5] mb-1.5"
            >
              Reviewer Rationale / Conditions Note (Optional)
            </label>
            <textarea
              id="reviewer-notes"
              rows={2}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Record executive approval conditions, follow-up owners, or reasons for deferral..."
              className="w-full rounded-lg bg-[#0D0E17] border border-[#2E3043] px-3.5 py-2 text-sm text-[#F2F0F7] placeholder-[#A0A3B5]/60 focus:outline-none focus:ring-2 focus:ring-[#9B87F5]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleApprovalAction('accepted')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                simulation.humanApproval.status === 'accepted'
                  ? 'bg-[#45C9A5] text-[#0D0E17]'
                  : 'bg-[#202233] text-[#45C9A5] border border-[#45C9A5]/50 hover:bg-[#45C9A5]/15'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Accept Recommendation</span>
            </button>

            <button
              type="button"
              onClick={() => handleApprovalAction('further_review')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                simulation.humanApproval.status === 'further_review'
                  ? 'bg-[#F5BC62] text-[#0D0E17]'
                  : 'bg-[#202233] text-[#F5BC62] border border-[#F5BC62]/50 hover:bg-[#F5BC62]/15'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Request Further Review</span>
            </button>

            <button
              type="button"
              onClick={() => handleApprovalAction('rejected')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                simulation.humanApproval.status === 'rejected'
                  ? 'bg-[#F08080] text-[#0D0E17]'
                  : 'bg-[#202233] text-[#F08080] border border-[#F08080]/50 hover:bg-[#F08080]/15'
              }`}
            >
              <XCircle className="w-4 h-4" />
              <span>Reject Recommendation</span>
            </button>
          </div>
        </div>
      </section>

      {/* Printable Decision Passport Document */}
      <article className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 sm:p-8 space-y-8 print-card">
        {/* Document Masthead */}
        <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#2E3043]">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <DecisionTwinLogo size={28} />
              <span className="font-display font-semibold text-sm text-[#D6B77C] print-heading">
                DECISION TWIN AI · DECISION PASSPORT
              </span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#F2F0F7] print-heading">
              {simulation.input.title}
            </h2>
            <p className="text-xs text-[#A0A3B5] print-muted">
              {simulation.input.industry} · {simulation.input.organizationSize} · Budget:{' '}
              {simulation.input.availableBudget} · Timeline: {simulation.input.implementationTimeline}
            </p>
          </div>

          <div className="text-left sm:text-right font-mono text-xs space-y-1 shrink-0 text-[#A0A3B5] print-muted">
            <p className="text-[#F2F0F7] font-semibold print-heading">
              ID: {simulation.id}
            </p>
            <p>Timestamp: {new Date(simulation.createdAt).toLocaleString()}</p>
            <p>Methodology: {simulation.methodologyVersion}</p>
            <p>
              Mode:{' '}
              {simulation.mode === 'live_ai'
                ? `Live AI (${simulation.modelUsed})`
                : 'Offline Demo Mode'}
            </p>
          </div>
        </header>

        {/* Executive Synthesis Metrics Row */}
        <section className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-[#0D0E17] border border-[#2E3043] print-card">
            <p className="text-[11px] text-[#A0A3B5] print-muted">Final Recommendation</p>
            <p className="mt-1.5 font-display text-base font-semibold text-[#D6B77C] print-heading">
              {formatRecommendation(synthesis.recommendedDecision)}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#0D0E17] border border-[#2E3043] print-card">
            <p className="text-[11px] text-[#A0A3B5] print-muted">Heuristic Feasibility</p>
            <p className="mt-1.5 font-mono text-xl font-semibold text-[#F2F0F7] tabular-nums print-heading">
              {synthesis.overallFeasibility}/100
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#0D0E17] border border-[#2E3043] print-card">
            <p className="text-[11px] text-[#A0A3B5] print-muted">Decision Fragility Index</p>
            <p className="mt-1.5 font-mono text-xl font-semibold text-[#F2F0F7] tabular-nums print-heading">
              {dfi.score}/100{' '}
              <span className="text-xs font-sans font-medium text-[#F5BC62] print-muted">
                ({dfi.classification})
              </span>
            </p>
          </div>
          <div className="p-4 rounded-lg bg-[#0D0E17] border border-[#2E3043] print-card">
            <p className="text-[11px] text-[#A0A3B5] print-muted">Human Approval</p>
            <p className="mt-1.5 text-sm font-semibold text-[#F2F0F7] print-heading">
              {formatApprovalStatus(simulation.humanApproval.status)}
            </p>
            {simulation.humanApproval.decidedAt && (
              <p className="text-[11px] text-[#A0A3B5] mt-0.5 print-muted">
                {new Date(simulation.humanApproval.decidedAt).toLocaleString()}
              </p>
            )}
          </div>
        </section>

        {/* Executive Summary & Reviewer Notes */}
        <section className="space-y-3">
          <h3 className="font-display text-base font-semibold text-[#F2F0F7] print-heading">
            1. Executive Synthesis
          </h3>
          <p className="text-sm text-[#F2F0F7]/90 leading-relaxed print-heading">
            {synthesis.executiveSummary}
          </p>
          {simulation.humanApproval.reviewerNotes && (
            <div className="p-3.5 rounded-lg bg-[#202233] border border-[#2E3043] text-xs print-card">
              <p className="font-semibold text-[#D6B77C] print-heading">
                Human Reviewer Note:
              </p>
              <p className="mt-1 text-[#F2F0F7] print-muted">
                {simulation.humanApproval.reviewerNotes}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 text-xs sm:text-sm">
            <div className="space-y-1.5">
              <p className="font-semibold text-[#45C9A5] print-heading">
                Key Supporting Reasons
              </p>
              <ul className="space-y-1 text-[#A0A3B5] print-muted">
                {(Array.isArray(synthesis.keyReasons) ? synthesis.keyReasons : []).map((r, i) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>
            </div>
            <div className="space-y-1.5">
              <p className="font-semibold text-[#F5BC62] print-heading">
                Conditions Required Before Implementation
              </p>
              <ul className="space-y-1 text-[#A0A3B5] print-muted">
                {(Array.isArray(synthesis.conditionsRequired)
                  ? synthesis.conditionsRequired
                  : []
                ).map((c, i) => (
                  <li key={i}>• {c}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Original Decision Context */}
        <section className="space-y-3 pt-6 border-t border-[#2E3043]">
          <h3 className="font-display text-base font-semibold text-[#F2F0F7] print-heading">
            2. Original Decision Context
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div>
              <p className="font-semibold text-[#A0A3B5] print-muted">Proposed Action</p>
              <p className="mt-1 text-[#F2F0F7] print-heading">
                {simulation.input.proposedAction}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#A0A3B5] print-muted">Primary Objective</p>
              <p className="mt-1 text-[#F2F0F7] print-heading">
                {simulation.input.primaryObjective}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#A0A3B5] print-muted">Known Constraints</p>
              <p className="mt-1 text-[#A0A3B5] print-muted">
                {simulation.input.knownConstraints}
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#A0A3B5] print-muted">
                Key Assumptions & Risk Tolerance ({simulation.input.riskTolerance})
              </p>
              <p className="mt-1 text-[#A0A3B5] print-muted">
                {simulation.input.keyAssumptions}
              </p>
            </div>
          </div>
        </section>

        {/* Specialist Agent Findings & Evidence References */}
        <section className="space-y-4 pt-6 border-t border-[#2E3043]">
          <h3 className="font-display text-base font-semibold text-[#F2F0F7] print-heading">
            3. Specialist Agent Findings & Evidence References
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agentList.map((slot) => {
              const a = slot.analysis!;
              const refs = Array.isArray(a.evidenceReferences) ? a.evidenceReferences : [];
              return (
                <div
                  key={slot.role}
                  className="p-4 rounded-lg bg-[#0D0E17] border border-[#2E3043] space-y-2 text-xs print-card"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#F2F0F7] print-heading">
                      {a.agentName}
                    </span>
                    <span className="font-mono text-[#D6B77C] print-heading">
                      {a.feasibilityScore}/100 · {formatRecommendation(a.recommendation)}
                    </span>
                  </div>
                  <p className="text-[#A0A3B5] leading-relaxed print-muted">
                    {a.summary}
                  </p>
                  {refs.length > 0 && (
                    <div className="pt-2 border-t border-[#2E3043]/60">
                      <p className="font-semibold text-[#9B87F5] print-heading">
                        Evidence Cited:
                      </p>
                      <ul className="mt-1 space-y-0.5 text-[#A0A3B5] print-muted">
                        {refs.map((ref, idx) => (
                          <li key={idx}>– {ref}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Cross-Agent Conflicts */}
        {simulation.adversarialReview && (
          <section className="space-y-3 pt-6 border-t border-[#2E3043]">
            <h3 className="font-display text-base font-semibold text-[#F2F0F7] print-heading">
              4. Cross-Agent Adversarial Review & Unresolved Conflicts
            </h3>
            <p className="text-xs sm:text-sm text-[#A0A3B5] print-muted">
              {simulation.adversarialReview.overallTensionSummary}
            </p>
            <div className="space-y-2.5">
              {(Array.isArray(simulation.adversarialReview.conflicts)
                ? simulation.adversarialReview.conflicts
                : []
              ).map((c, cIdx) => {
                const involved = Array.isArray(c?.agentsInvolved)
                  ? c.agentsInvolved
                  : ['Specialist Agents'];
                return (
                  <div
                    key={c?.id || `passport-conflict-${cIdx}`}
                    className="p-3.5 rounded-lg bg-[#0D0E17] border border-[#2E3043] text-xs space-y-1 print-card"
                  >
                    <div className="flex flex-wrap justify-between gap-2 font-semibold">
                      <span className="text-[#D6B77C] print-heading">
                        {involved.join(' vs ')}
                      </span>
                      <span className="uppercase font-mono text-[#F5BC62] print-heading">
                        {c?.severity ?? 'medium'} severity
                      </span>
                    </div>
                    <p className="text-[#F2F0F7] print-heading">{c?.conflictDescription ?? ''}</p>
                    <p className="text-[#45C9A5] print-muted">
                      Mitigation: {c?.proposedResolution ?? ''}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Counterfactual Scenario Comparison & Fragility Breakdown */}
        <section className="space-y-4 pt-6 border-t border-[#2E3043]">
          <h3 className="font-display text-base font-semibold text-[#F2F0F7] print-heading">
            5. Counterfactual Scenarios & Decision Fragility Index
          </h3>
          <div className="p-3.5 rounded-lg bg-[#0D0E17] border border-[#2E3043] text-xs font-mono text-[#A0A3B5] print-card print-muted">
            DFI ({dfi.score}/100 — {dfi.classification}) = 0.30×Financial({dfi.components.financialStress}) + 0.25×Operational({dfi.components.operationalRisk}) + 0.20×Conflict({dfi.components.conflictRisk}) + 0.15×EvidenceGap({dfi.components.evidenceGap}) + 0.10×Stakeholder({dfi.components.stakeholderRisk}) | Stress Sliders: +{simulation.scenarioControls.budgetOverrunPct}% Cost, -{simulation.scenarioControls.revenueShortfallPct}% Benefit, +{simulation.scenarioControls.implementationDelayMonths}m Delay
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            {(Array.isArray(synthesis.scenarios) ? synthesis.scenarios : []).map((sc) => (
              <div
                key={sc.id}
                className="p-4 rounded-lg bg-[#0D0E17] border border-[#2E3043] space-y-2 print-card"
              >
                <p className="font-semibold text-[#F2F0F7] print-heading">{sc.label}</p>
                <p className="text-[#D6B77C] print-heading">{sc.estimatedCostImpact}</p>
                <p className="text-[#A0A3B5] print-muted">{sc.expectedOperationalOutcome}</p>
                <p className="text-[#F2F0F7] pt-1 border-t border-[#2E3043]/60 print-heading">
                  Action: {sc.recommendedAction}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Prioritised Action Plan & Verification Checklist */}
        <section className="space-y-4 pt-6 border-t border-[#2E3043]">
          <h3 className="font-display text-base font-semibold text-[#F2F0F7] print-heading">
            6. Prioritised Action Plan & Verification Checklist
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#2E3043] text-[#A0A3B5] print-muted">
                  <th className="py-2 pr-3 font-medium">Priority</th>
                  <th className="py-2 px-3 font-medium">Required Action</th>
                  <th className="py-2 px-3 font-medium">Owner</th>
                  <th className="py-2 pl-3 font-medium">Timeframe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E3043]">
                {(Array.isArray(synthesis.prioritisedActionPlan)
                  ? synthesis.prioritisedActionPlan
                  : []
                ).map((step, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 pr-3 font-mono font-semibold text-[#D6B77C] print-heading">
                      {step.priority}
                    </td>
                    <td className="py-2.5 px-3 text-[#F2F0F7] print-heading">
                      {step.action}
                    </td>
                    <td className="py-2.5 px-3 text-[#A0A3B5] print-muted">
                      {step.owner}
                    </td>
                    <td className="py-2.5 pl-3 font-mono text-[#A0A3B5] whitespace-nowrap print-muted">
                      {step.timeframe}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {Array.isArray(synthesis.informationRequiringVerification) &&
            synthesis.informationRequiringVerification.length > 0 && (
              <div className="space-y-1.5 text-xs">
                <p className="font-semibold text-[#F5BC62] print-heading">
                  Information Requiring Verification Before Execution
                </p>
                <ul className="space-y-1 text-[#A0A3B5] print-muted">
                  {synthesis.informationRequiringVerification.map((v, i) => (
                    <li key={i}>• {v}</li>
                  ))}
                </ul>
              </div>
            )}
        </section>

        {/* Passport Disclaimer Footer */}
        <footer className="pt-4 border-t border-[#2E3043] text-[11px] text-[#A0A3B5] leading-relaxed print-muted">
          <p>
            Generated by Decision Twin AI (INNOVEXERA · BUILD 2036) under {simulation.methodologyVersion}. Feasibility scores, counterfactual estimates, and the Decision Fragility Index are experimental heuristics based strictly on user-supplied context—not guaranteed future outcomes or professional financial, legal, compliance, or medical advice.
          </p>
        </footer>
      </article>
    </div>
  );
}
