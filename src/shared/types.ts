import { z } from 'zod';

export const RiskToleranceSchema = z.enum(['low', 'medium', 'high']);
export type RiskTolerance = z.infer<typeof RiskToleranceSchema>;

export const RecommendationSchema = z.enum([
  'proceed',
  'proceed_with_conditions',
  'defer',
  'reject',
]);
export type Recommendation = z.infer<typeof RecommendationSchema>;

export const SeveritySchema = z.enum(['low', 'medium', 'high', 'critical']);
export type Severity = z.infer<typeof SeveritySchema>;

export const LikelihoodSchema = z.enum(['low', 'medium', 'high']);
export type Likelihood = z.infer<typeof LikelihoodSchema>;

export const AgentRoleSchema = z.enum([
  'financial',
  'operational',
  'governance',
  'human',
]);
export type AgentRole = z.infer<typeof AgentRoleSchema>;

export const AgentStatusSchema = z.enum([
  'waiting',
  'analyzing',
  'completed',
  'failed',
]);
export type AgentStatus = z.infer<typeof AgentStatusSchema>;

export const ExecutionModeSchema = z.enum(['live_ai', 'offline_demo']);
export type ExecutionMode = z.infer<typeof ExecutionModeSchema>;

export const HumanApprovalStatusSchema = z.enum([
  'pending',
  'accepted',
  'further_review',
  'rejected',
]);
export type HumanApprovalStatus = z.infer<typeof HumanApprovalStatusSchema>;

export const DecisionInputSchema = z.object({
  title: z.string().trim().min(5, 'Decision title must be at least 5 characters').max(200),
  businessContext: z.string().trim().min(20, 'Provide at least 20 characters of business context').max(3000),
  industry: z.string().trim().min(2, 'Specify industry').max(120),
  organizationSize: z.string().trim().min(2, 'Specify organisation size').max(120),
  proposedAction: z.string().trim().min(10, 'Describe the proposed action').max(2000),
  primaryObjective: z.string().trim().min(10, 'Describe the primary objective').max(1000),
  availableBudget: z.string().trim().min(2, 'Specify available budget').max(120),
  implementationTimeline: z.string().trim().min(2, 'Specify implementation timeline').max(120),
  knownConstraints: z.string().trim().min(5, 'List known constraints').max(2000),
  keyAssumptions: z.string().trim().min(5, 'List key assumptions').max(2000),
  stakeholdersAffected: z.string().trim().min(3, 'List affected stakeholders').max(1000),
  riskTolerance: RiskToleranceSchema,
  supportingEvidence: z.string().max(12000).optional().default(''),
  supportingEvidenceFileName: z.string().max(180).optional().default(''),
  // Optional structured numeric hints for deterministic financial stress-testing
  budgetAmountInr: z.number().nonnegative().optional(),
  expectedAnnualBenefitInr: z.number().nonnegative().optional(),
  expectedAnnualOperatingCostInr: z.number().nonnegative().optional(),
  timelineMonths: z.number().positive().max(120).optional(),
  sampleCaseId: z.string().max(60).optional(),
});

export type DecisionInput = z.infer<typeof DecisionInputSchema>;

const safeStringArray = (maxItems = 12, maxLen = 1500) =>
  z
    .preprocess(
      (val) => {
        if (!Array.isArray(val)) return [];
        return val
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .slice(0, maxItems)
          .map((item) => item.trim().slice(0, maxLen));
      },
      z.array(z.string())
    );

const safeScore = (fallback = 50) =>
  z.preprocess((val) => {
    const num = typeof val === 'number' ? val : Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.round(Math.min(100, Math.max(0, num)));
  }, z.number().min(0).max(100));

const safeRecommendation = z.preprocess((val) => {
  if (typeof val !== 'string') return 'proceed_with_conditions';
  const norm = val.trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (norm === 'proceed' || norm === 'proceed_with_conditions' || norm === 'defer' || norm === 'reject') {
    return norm;
  }
  return 'proceed_with_conditions';
}, RecommendationSchema);

const safeSeverity = z.preprocess((val) => {
  if (typeof val !== 'string') return 'medium';
  const norm = val.trim().toLowerCase();
  if (norm === 'low' || norm === 'medium' || norm === 'high' || norm === 'critical') {
    return norm;
  }
  return 'medium';
}, SeveritySchema);

const safeLikelihood = z.preprocess((val) => {
  if (typeof val !== 'string') return 'medium';
  const norm = val.trim().toLowerCase();
  if (norm === 'low' || norm === 'medium' || norm === 'high') {
    return norm;
  }
  return 'medium';
}, LikelihoodSchema);

export const RiskItemSchema = z.object({
  title: z.string().trim().min(1).max(300).catch('Unspecified Risk'),
  description: z.string().trim().min(1).max(1500).catch('Risk detail unavailable.'),
  severity: safeSeverity,
  likelihood: safeLikelihood,
});
export type RiskItem = z.infer<typeof RiskItemSchema>;

export const AgentAnalysisSchema = z.object({
  agentRole: AgentRoleSchema.catch('financial'),
  agentName: z.string().trim().min(1).max(160).catch('Specialist Agent'),
  feasibilityScore: safeScore(50),
  summary: z.string().trim().min(1).max(3000),
  keyFindings: safeStringArray(10, 1200).refine((arr) => arr.length >= 1, {
    message: 'At least one key finding is required',
  }),
  evidenceReferences: safeStringArray(10, 1200),
  identifiedAssumptions: safeStringArray(10, 1200),
  missingInformation: safeStringArray(10, 1200),
  riskItems: z.preprocess(
    (val) => (Array.isArray(val) ? val.slice(0, 10) : []),
    z.array(RiskItemSchema)
  ),
  recommendedMitigations: safeStringArray(10, 1200),
  recommendation: safeRecommendation,
});
export type AgentAnalysis = z.infer<typeof AgentAnalysisSchema>;

export interface AgentExecutionSlot {
  role: AgentRole;
  displayName: string;
  status: AgentStatus;
  analysis: AgentAnalysis | null;
  error: string | null;
  errorCode?: string | null;
  durationMs?: number;
}

export const ConflictItemSchema = z.object({
  id: z.string().trim().min(1).max(80).catch('conflict-item'),
  agentsInvolved: z.preprocess(
    (val) => {
      if (!Array.isArray(val)) return ['Specialist Agents'];
      const cleaned = val
        .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
        .slice(0, 4)
        .map((s) => s.trim().slice(0, 120));
      return cleaned.length > 0 ? cleaned : ['Specialist Agents'];
    },
    z.array(z.string()).min(1)
  ),
  conflictDescription: z.string().trim().min(1).max(1500),
  supportingAgentFindings: safeStringArray(8, 1000),
  severity: safeSeverity,
  proposedResolution: z.string().trim().min(1).max(1500),
});
export type ConflictItem = z.infer<typeof ConflictItemSchema>;

export const AdversarialReviewSchema = z.object({
  overallTensionSummary: z.string().trim().min(1).max(3000),
  consensusReached: z.preprocess((val) => Boolean(val), z.boolean()),
  conflicts: z.preprocess(
    (val) => (Array.isArray(val) ? val.slice(0, 10) : []),
    z.array(ConflictItemSchema)
  ),
  unsupportedAssumptions: safeStringArray(10, 1200),
  overlookedRisks: safeStringArray(10, 1200),
  ignoredDependencies: safeStringArray(10, 1200),
  informationRequiringVerification: safeStringArray(10, 1200),
});
export type AdversarialReview = z.infer<typeof AdversarialReviewSchema>;

export const CounterfactualScenarioSchema = z.object({
  id: z.enum(['optimistic', 'baseline', 'adverse']),
  label: z.string().trim().min(1).max(160),
  explicitAssumptions: safeStringArray(8, 1000),
  estimatedCostImpact: z.string().trim().min(1).max(800),
  expectedOperationalOutcome: z.string().trim().min(1).max(1200),
  majorRisks: safeStringArray(8, 1000),
  stakeholderImpact: z.string().trim().min(1).max(1200),
  recommendedAction: z.string().trim().min(1).max(1000),
});
export type CounterfactualScenario = z.infer<typeof CounterfactualScenarioSchema>;

export const DecisionAlternativeSchema = z.object({
  id: z.enum(['immediate', 'phased', 'defer']),
  label: z.string().trim().min(1).max(200),
  description: z.string().trim().min(1).max(1200),
  estimatedUpfrontExposure: z.string().trim().min(1).max(500),
  timeToValue: z.string().trim().min(1).max(300),
  pros: safeStringArray(8, 800),
  cons: safeStringArray(8, 800),
  fitForCurrentContext: z.preprocess((val) => {
    if (typeof val !== 'string') return 'moderate';
    const norm = val.trim().toLowerCase();
    if (norm === 'strong' || norm === 'moderate' || norm === 'weak') return norm;
    return 'moderate';
  }, z.enum(['strong', 'moderate', 'weak'])),
});
export type DecisionAlternative = z.infer<typeof DecisionAlternativeSchema>;

export const DfiBaseInputsSchema = z.object({
  financialStress: safeScore(55),
  operationalRisk: safeScore(55),
  conflictRisk: safeScore(50),
  evidenceGap: safeScore(55),
  stakeholderRisk: safeScore(50),
});
export type DfiBaseInputs = z.infer<typeof DfiBaseInputsSchema>;

export const ActionPlanItemSchema = z.object({
  priority: z.preprocess((val) => {
    if (typeof val !== 'string') return 'P1';
    const norm = val.trim().toUpperCase();
    if (norm === 'P0' || norm === 'P1' || norm === 'P2') return norm;
    return 'P1';
  }, z.enum(['P0', 'P1', 'P2'])),
  action: z.string().trim().min(1).max(1000),
  owner: z.string().trim().min(1).max(200).catch('Decision Sponsor'),
  timeframe: z.string().trim().min(1).max(200).catch('TBD'),
});
export type ActionPlanItem = z.infer<typeof ActionPlanItemSchema>;

export const DecisionSynthesisSchema = z.object({
  recommendedDecision: safeRecommendation,
  recommendedAlternative: z.preprocess((val) => {
    if (typeof val !== 'string') return 'phased';
    const norm = val.trim().toLowerCase();
    if (norm === 'immediate' || norm === 'phased' || norm === 'defer') return norm;
    return 'phased';
  }, z.enum(['immediate', 'phased', 'defer'])),
  executiveSummary: z.string().trim().min(1).max(3500),
  overallFeasibility: safeScore(50),
  dfiBaseInputs: DfiBaseInputsSchema,
  keyReasons: safeStringArray(10, 1000),
  majorUnresolvedRisks: safeStringArray(10, 1000),
  conditionsRequired: safeStringArray(10, 1000),
  scenarios: z.array(CounterfactualScenarioSchema).min(1).max(3),
  alternatives: z.array(DecisionAlternativeSchema).min(1).max(3),
  scenarioAssumptions: safeStringArray(10, 1000),
  informationRequiringVerification: safeStringArray(10, 1000),
  prioritisedActionPlan: z.preprocess(
    (val) => (Array.isArray(val) ? val.slice(0, 10) : []),
    z.array(ActionPlanItemSchema)
  ),
});
export type DecisionSynthesis = z.infer<typeof DecisionSynthesisSchema>;

export interface ScenarioControls {
  budgetOverrunPct: number; // 0 to 60
  revenueShortfallPct: number; // 0 to 50
  implementationDelayMonths: number; // 0 to 12
  riskTolerance: RiskTolerance;
}

export type DfiClassification = 'Resilient' | 'Manageable' | 'Fragile' | 'Critical';

export interface DfiResult {
  score: number;
  classification: DfiClassification;
  components: {
    financialStress: number;
    operationalRisk: number;
    conflictRisk: number;
    evidenceGap: number;
    stakeholderRisk: number;
  };
  weightedContributions: {
    financialStress: number;
    operationalRisk: number;
    conflictRisk: number;
    evidenceGap: number;
    stakeholderRisk: number;
  };
}

export interface DecisionSimulation {
  id: string;
  createdAt: string;
  updatedAt: string;
  methodologyVersion: string;
  mode: ExecutionMode;
  modelUsed: string;
  input: DecisionInput;
  agents: Record<AgentRole, AgentExecutionSlot>;
  adversarialStatus: AgentStatus;
  adversarialError: string | null;
  adversarialReview: AdversarialReview | null;
  synthesisStatus: AgentStatus;
  synthesisError: string | null;
  synthesis: DecisionSynthesis | null;
  scenarioControls: ScenarioControls;
  humanApproval: {
    status: HumanApprovalStatus;
    reviewerNotes: string;
    decidedAt: string | null;
  };
  isSampleCase: boolean;
}

export type NavSection =
  | 'command-center'
  | 'new-decision'
  | 'agent-arena'
  | 'scenario-lab'
  | 'decision-passport'
  | 'decision-history'
  | 'how-it-works';

export interface ServerHealth {
  ok: boolean;
  liveAiConfigured: boolean;
  model: string;
  protocolVersion: string;
}

export const AGENT_METADATA: Record<
  AgentRole,
  {
    name: string;
    shortName: string;
    focus: string;
    accentColor: string;
  }
> = {
  financial: {
    name: 'Financial Intelligence Agent',
    shortName: 'Financial',
    focus: 'Budget feasibility, cash-flow exposure, break-even & downside risk',
    accentColor: '#D6B77C',
  },
  operational: {
    name: 'Operational Intelligence Agent',
    shortName: 'Operational',
    focus: 'Delivery timelines, capacity, technology readiness & bottlenecks',
    accentColor: '#9B87F5',
  },
  governance: {
    name: 'Governance & Compliance Agent',
    shortName: 'Governance',
    focus: 'Regulatory considerations, privacy, security & contractual risk',
    accentColor: '#45C9A5',
  },
  human: {
    name: 'Human & Societal Impact Agent',
    shortName: 'Human Impact',
    focus: 'Workforce transition, customer trust, accessibility & fairness',
    accentColor: '#F5BC62',
  },
};

export const METHODOLOGY_VERSION = 'DTIP v1.0';
