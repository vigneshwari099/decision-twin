import { calculateDfi } from './scoring.ts';
import type { DecisionSimulation, Recommendation } from './types.ts';

export function formatInr(amount: number): string {
  const isNeg = amount < 0;
  const abs = Math.abs(Math.round(amount));
  const formatted = new Intl.NumberFormat('en-IN').format(abs);
  return `${isNeg ? '-' : ''}INR ${formatted}`;
}

export function formatInrCompact(amount: number): string {
  const isNeg = amount < 0;
  const abs = Math.abs(amount);
  const sign = isNeg ? '-' : '';
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(1)}L`;
  }
  if (abs >= 1000) {
    return `${sign}₹${(abs / 1000).toFixed(0)}K`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function formatRecommendation(rec: Recommendation | undefined): string {
  switch (rec) {
    case 'proceed':
      return 'Proceed';
    case 'proceed_with_conditions':
      return 'Proceed with Conditions';
    case 'defer':
      return 'Defer';
    case 'reject':
      return 'Reject';
    default:
      return 'Pending';
  }
}

export function formatApprovalStatus(status: DecisionSimulation['humanApproval']['status']): string {
  switch (status) {
    case 'accepted':
      return 'Recommendation Accepted';
    case 'further_review':
      return 'Further Review Requested';
    case 'rejected':
      return 'Recommendation Rejected';
    default:
      return 'Pending Human Approval';
  }
}

export function buildDecisionPassportPayload(simulation: DecisionSimulation) {
  const dfi = simulation.synthesis
    ? calculateDfi(simulation.synthesis.dfiBaseInputs, simulation.scenarioControls)
    : null;

  return {
    passportVersion: '1.0',
    product: 'Decision Twin AI (INNOVEXERA)',
    methodologyVersion: simulation.methodologyVersion,
    decisionId: simulation.id,
    generatedAt: new Date().toISOString(),
    simulationTimestamp: simulation.createdAt,
    executionMode:
      simulation.mode === 'live_ai'
        ? 'Live Gemini AI Mode'
        : 'Offline Demonstration Mode',
    modelUsed: simulation.modelUsed,
    disclaimer:
      'Decision Twin AI provides structured decision support based on user-supplied context and heuristic scoring. It does not guarantee future outcomes or constitute professional financial, legal, compliance, or medical advice.',
    decisionContext: {
      title: simulation.input.title,
      industry: simulation.input.industry,
      organizationSize: simulation.input.organizationSize,
      businessContext: simulation.input.businessContext,
      proposedAction: simulation.input.proposedAction,
      primaryObjective: simulation.input.primaryObjective,
      availableBudget: simulation.input.availableBudget,
      implementationTimeline: simulation.input.implementationTimeline,
      knownConstraints: simulation.input.knownConstraints,
      keyAssumptions: simulation.input.keyAssumptions,
      stakeholdersAffected: simulation.input.stakeholdersAffected,
      riskTolerance: simulation.input.riskTolerance,
      supportingEvidenceProvided: Boolean(simulation.input.supportingEvidence?.trim()),
    },
    specialistAgentFindings: Object.values(simulation.agents).map((slot) => ({
      role: slot.role,
      name: slot.displayName,
      status: slot.status,
      analysis: slot.analysis,
      error: slot.error,
    })),
    adversarialCrossAgentReview: simulation.adversarialReview,
    decisionFragilityIndex: dfi,
    scenarioStressParameters: simulation.scenarioControls,
    finalSynthesis: simulation.synthesis,
    humanGovernanceApproval: simulation.humanApproval,
  };
}

export function downloadPassportJson(simulation: DecisionSimulation): void {
  const payload = buildDecisionPassportPayload(simulation);
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeSlug = simulation.input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
  link.href = url;
  link.download = `decision-passport-${simulation.id.toLowerCase()}-${safeSlug || 'export'}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildExecutiveSummaryText(simulation: DecisionSimulation): string {
  const dfi = simulation.synthesis
    ? calculateDfi(simulation.synthesis.dfiBaseInputs, simulation.scenarioControls)
    : null;

  const lines: string[] = [
    `DECISION PASSPORT — ${simulation.input.title}`,
    `Decision ID: ${simulation.id} | Protocol: ${simulation.methodologyVersion}`,
    `Execution Mode: ${simulation.mode === 'live_ai' ? 'Live Gemini AI' : 'Offline Demonstration Mode'}`,
    `Timestamp: ${new Date(simulation.createdAt).toLocaleString()}`,
    `Human Approval Status: ${formatApprovalStatus(simulation.humanApproval.status)}`,
    '',
    `RECOMMENDATION: ${formatRecommendation(simulation.synthesis?.recommendedDecision)}`,
    `OVERALL FEASIBILITY (HEURISTIC): ${simulation.synthesis ? `${simulation.synthesis.overallFeasibility}/100` : 'N/A'}`,
    `DECISION FRAGILITY INDEX (DFI): ${dfi ? `${dfi.score}/100 (${dfi.classification})` : 'N/A'}`,
    '',
    'EXECUTIVE SUMMARY:',
    simulation.synthesis?.executiveSummary ?? 'Synthesis not yet completed.',
    '',
    'KEY REASONS:',
    ...(Array.isArray(simulation.synthesis?.keyReasons) &&
    simulation.synthesis.keyReasons.length > 0
      ? simulation.synthesis.keyReasons.map((r, i) => `${i + 1}. ${r}`)
      : ['None']),
    '',
    'CONDITIONS REQUIRED BEFORE IMPLEMENTATION:',
    ...(Array.isArray(simulation.synthesis?.conditionsRequired) &&
    simulation.synthesis.conditionsRequired.length > 0
      ? simulation.synthesis.conditionsRequired.map((c, i) => `${i + 1}. ${c}`)
      : ['None']),
    '',
    'MAJOR UNRESOLVED RISKS:',
    ...(Array.isArray(simulation.synthesis?.majorUnresolvedRisks) &&
    simulation.synthesis.majorUnresolvedRisks.length > 0
      ? simulation.synthesis.majorUnresolvedRisks.map((r, i) => `${i + 1}. ${r}`)
      : ['None']),
    '',
    'DISCLAIMER: Decision Twin AI provides experimental decision support based on user-provided context and heuristic models. It does not guarantee future outcomes or replace professional financial, legal, or medical advice.',
  ];

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
