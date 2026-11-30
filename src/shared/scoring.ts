import type {
  DecisionInput,
  DfiBaseInputs,
  DfiClassification,
  DfiResult,
  RiskTolerance,
  ScenarioControls,
} from './types.ts';

export const DFI_WEIGHTS = {
  financialStress: 0.3,
  operationalRisk: 0.25,
  conflictRisk: 0.2,
  evidenceGap: 0.15,
  stakeholderRisk: 0.1,
} as const;

export function clamp(value: number, min: number, max: number): number {
  if (Number.isNaN(value) || !Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function classifyDfi(score: number): DfiClassification {
  if (score <= 25) return 'Resilient';
  if (score <= 50) return 'Manageable';
  if (score <= 75) return 'Fragile';
  return 'Critical';
}

/**
 * Deterministic Decision Fragility Index (DFI) Calculation:
 * DFI = 0.30 * financialStress
 *     + 0.25 * operationalRisk
 *     + 0.20 * conflictRisk
 *     + 0.15 * evidenceGap
 *     + 0.10 * stakeholderRisk
 * Clamped to [0, 100].
 *
 * Experimental heuristic model — not a statistically validated risk model.
 */
export function calculateDfi(
  baseInputs: DfiBaseInputs,
  controls?: ScenarioControls
): DfiResult {
  const budgetOverrun = controls?.budgetOverrunPct ?? 0;
  const revenueShortfall = controls?.revenueShortfallPct ?? 0;
  const delayMonths = controls?.implementationDelayMonths ?? 0;
  const riskTolerance: RiskTolerance = controls?.riskTolerance ?? 'medium';

  // Risk tolerance modifies perceived stress sensitivity:
  // Low tolerance amplifies fragility sensitivity; high tolerance moderates it slightly.
  const toleranceMultiplier =
    riskTolerance === 'low' ? 1.12 : riskTolerance === 'high' ? 0.9 : 1.0;

  // Deterministic stress propagation from scenario sliders:
  const adjustedFinancial = clamp(
    (baseInputs.financialStress + budgetOverrun * 0.55 + revenueShortfall * 0.6 + delayMonths * 1.1) *
      toleranceMultiplier,
    0,
    100
  );

  const adjustedOperational = clamp(
    (baseInputs.operationalRisk + delayMonths * 2.8 + budgetOverrun * 0.18) *
      (riskTolerance === 'low' ? 1.06 : riskTolerance === 'high' ? 0.94 : 1.0),
    0,
    100
  );

  const adjustedConflict = clamp(
    baseInputs.conflictRisk +
      (budgetOverrun > 20 ? (budgetOverrun - 20) * 0.25 : 0) +
      (revenueShortfall > 15 ? (revenueShortfall - 15) * 0.2 : 0),
    0,
    100
  );

  const adjustedEvidence = clamp(
    baseInputs.evidenceGap + (riskTolerance === 'low' ? 5 : riskTolerance === 'high' ? -4 : 0),
    0,
    100
  );

  const adjustedStakeholder = clamp(
    baseInputs.stakeholderRisk + delayMonths * 1.4 + budgetOverrun * 0.12,
    0,
    100
  );

  const cFin = Number((adjustedFinancial * DFI_WEIGHTS.financialStress).toFixed(2));
  const cOps = Number((adjustedOperational * DFI_WEIGHTS.operationalRisk).toFixed(2));
  const cConf = Number((adjustedConflict * DFI_WEIGHTS.conflictRisk).toFixed(2));
  const cEvid = Number((adjustedEvidence * DFI_WEIGHTS.evidenceGap).toFixed(2));
  const cStake = Number((adjustedStakeholder * DFI_WEIGHTS.stakeholderRisk).toFixed(2));

  const rawScore = cFin + cOps + cConf + cEvid + cStake;
  const score = Math.round(clamp(rawScore, 0, 100));

  return {
    score,
    classification: classifyDfi(score),
    components: {
      financialStress: Math.round(adjustedFinancial),
      operationalRisk: Math.round(adjustedOperational),
      conflictRisk: Math.round(adjustedConflict),
      evidenceGap: Math.round(adjustedEvidence),
      stakeholderRisk: Math.round(adjustedStakeholder),
    },
    weightedContributions: {
      financialStress: cFin,
      operationalRisk: cOps,
      conflictRisk: cConf,
      evidenceGap: cEvid,
      stakeholderRisk: cStake,
    },
  };
}

/**
 * Extracts a numeric INR estimate from free-form budget strings such as
 * "INR 50,00,000", "50 lakhs", "40,00,000", "$500,000" when explicit numeric
 * hints are not set.
 */
export function parseBudgetEstimate(input: DecisionInput): {
  budgetInr: number;
  annualBenefitInr: number;
  annualOperatingCostInr: number;
  timelineMonths: number;
  isEstimated: boolean;
} {
  let isEstimated = false;

  const parseNumeric = (text: string): number | null => {
    const cleaned = text.replace(/,/g, '');
    const lakhMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac)/i);
    if (lakhMatch) return Number(lakhMatch[1]) * 100000;
    const croreMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:crore|cr)/i);
    if (croreMatch) return Number(croreMatch[1]) * 10000000;
    const millionMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:million|m\b)/i);
    if (millionMatch) return Number(millionMatch[1]) * 1000000;
    const numMatch = cleaned.match(/(\d+(?:\.\d+)?)/);
    if (numMatch) return Number(numMatch[1]);
    return null;
  };

  let budgetInr = input.budgetAmountInr ?? parseNumeric(input.availableBudget) ?? 2500000;
  if (!input.budgetAmountInr && parseNumeric(input.availableBudget) === null) {
    isEstimated = true;
  }
  if (budgetInr < 1000) {
    // Likely entered in lakhs or small unit; normalize safely to avoid zero-division visuals
    budgetInr = budgetInr * 100000;
    isEstimated = true;
  }

  let timelineMonths = input.timelineMonths ?? 6;
  if (!input.timelineMonths) {
    const monthMatch = input.implementationTimeline.match(/(\d+)\s*month/i);
    const yearMatch = input.implementationTimeline.match(/(\d+(?:\.\d+)?)\s*year/i);
    if (monthMatch) {
      timelineMonths = Number(monthMatch[1]);
    } else if (yearMatch) {
      timelineMonths = Math.round(Number(yearMatch[1]) * 12);
    } else {
      isEstimated = true;
    }
  }

  let annualBenefitInr = input.expectedAnnualBenefitInr ?? Math.round(budgetInr * 0.65);
  if (!input.expectedAnnualBenefitInr) {
    isEstimated = true;
  }

  let annualOperatingCostInr =
    input.expectedAnnualOperatingCostInr ?? Math.round(annualBenefitInr * 0.35);
  if (!input.expectedAnnualOperatingCostInr) {
    isEstimated = true;
  }

  return {
    budgetInr,
    annualBenefitInr,
    annualOperatingCostInr,
    timelineMonths: clamp(timelineMonths, 1, 60),
    isEstimated,
  };
}

export interface DeterministicScenarioMetric {
  scenarioId: 'optimistic' | 'baseline' | 'adverse';
  label: string;
  projectedCapitalCost: number;
  projectedAnnualNetBenefit: number;
  projected24MonthNetValue: number;
  effectiveTimelineMonths: number;
  estimatedPaybackMonths: number | null;
}

/**
 * Deterministic instant calculation for Scenario Lab charts and comparison tables.
 * Never invokes Gemini on slider movement.
 */
export function computeDeterministicScenarios(
  input: DecisionInput,
  controls: ScenarioControls
): {
  baselines: ReturnType<typeof parseBudgetEstimate>;
  metrics: DeterministicScenarioMetric[];
  alternatives: {
    id: 'immediate' | 'phased' | 'defer';
    label: string;
    capitalAtRisk: number;
    twoYearNetValue: number;
    deliveryMonths: number;
  }[];
} {
  const baselines = parseBudgetEstimate(input);
  const overrunFactor = 1 + controls.budgetOverrunPct / 100;
  const benefitFactor = 1 - controls.revenueShortfallPct / 100;
  const delay = controls.implementationDelayMonths;

  const scenarioMultipliers: Array<{
    id: 'optimistic' | 'baseline' | 'adverse';
    label: string;
    capexMult: number;
    benefitMult: number;
    opexMult: number;
    delayOffset: number;
  }> = [
    {
      id: 'optimistic',
      label: 'Optimistic',
      capexMult: 0.94,
      benefitMult: 1.18,
      opexMult: 0.92,
      delayOffset: -Math.min(1, delay),
    },
    {
      id: 'baseline',
      label: 'Baseline',
      capexMult: 1.0,
      benefitMult: 1.0,
      opexMult: 1.0,
      delayOffset: 0,
    },
    {
      id: 'adverse',
      label: 'Adverse',
      capexMult: 1.18,
      benefitMult: 0.72,
      opexMult: 1.15,
      delayOffset: 3,
    },
  ];

  const metrics: DeterministicScenarioMetric[] = scenarioMultipliers.map((s) => {
    const projectedCapitalCost = Math.round(
      baselines.budgetInr * overrunFactor * s.capexMult
    );
    const annualGrossBenefit = baselines.annualBenefitInr * benefitFactor * s.benefitMult;
    const annualOpex = baselines.annualOperatingCostInr * s.opexMult;
    const projectedAnnualNetBenefit = Math.round(annualGrossBenefit - annualOpex);
    const effectiveTimelineMonths = Math.max(
      1,
      Math.round(baselines.timelineMonths + delay + s.delayOffset)
    );

    // Operational months within a 24-month evaluation horizon after launch
    const activeMonthsIn24 = Math.max(0, 24 - effectiveTimelineMonths);
    const cumulative24Benefit = (projectedAnnualNetBenefit / 12) * activeMonthsIn24;
    const projected24MonthNetValue = Math.round(cumulative24Benefit - projectedCapitalCost);

    const monthlyNet = projectedAnnualNetBenefit / 12;
    const estimatedPaybackMonths =
      monthlyNet > 0
        ? Math.round(effectiveTimelineMonths + projectedCapitalCost / monthlyNet)
        : null;

    return {
      scenarioId: s.id,
      label: s.label,
      projectedCapitalCost,
      projectedAnnualNetBenefit,
      projected24MonthNetValue,
      effectiveTimelineMonths,
      estimatedPaybackMonths,
    };
  });

  const baselineMetric = metrics[1];

  // Deterministic alternative comparison based on baseline adjusted by controls
  const immediateCapex = baselineMetric.projectedCapitalCost;
  const phasedCapex = Math.round(baselineMetric.projectedCapitalCost * 0.58);
  const deferCapex = Math.round(baselines.budgetInr * 0.08); // discovery / readiness cost

  const immediateNet24 = baselineMetric.projected24MonthNetValue;
  const phasedActiveMonths = Math.max(0, 24 - (baselineMetric.effectiveTimelineMonths + 2));
  const phasedNet24 = Math.round(
    (baselineMetric.projectedAnnualNetBenefit * 0.78 / 12) * phasedActiveMonths - phasedCapex
  );
  const deferNet24 = -deferCapex;

  return {
    baselines,
    metrics,
    alternatives: [
      {
        id: 'immediate',
        label: 'Implement Immediately',
        capitalAtRisk: immediateCapex,
        twoYearNetValue: immediateNet24,
        deliveryMonths: baselineMetric.effectiveTimelineMonths,
      },
      {
        id: 'phased',
        label: 'Implement in Phases',
        capitalAtRisk: phasedCapex,
        twoYearNetValue: phasedNet24,
        deliveryMonths: baselineMetric.effectiveTimelineMonths + 3,
      },
      {
        id: 'defer',
        label: 'Defer / Maintain Current',
        capitalAtRisk: deferCapex,
        twoYearNetValue: deferNet24,
        deliveryMonths: 0,
      },
    ],
  };
}
