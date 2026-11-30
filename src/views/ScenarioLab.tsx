import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import {
  RotateCcw,
  RefreshCw,
  SlidersHorizontal,
  Info,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import {
  calculateDfi,
  computeDeterministicScenarios,
} from '../shared/scoring.ts';
import { formatInr, formatInrCompact } from '../shared/exportUtils.ts';
import type {
  DecisionSimulation,
  NavSection,
  RiskTolerance,
  ScenarioControls,
} from '../shared/types.ts';

interface ScenarioLabProps {
  simulation: DecisionSimulation | null;
  isReEvaluating: boolean;
  onUpdateControls: (controls: ScenarioControls) => void;
  onReEvaluateWithAi: () => void;
  onNavigate: (section: NavSection) => void;
}

export function ScenarioLab({
  simulation,
  isReEvaluating,
  onUpdateControls,
  onReEvaluateWithAi,
  onNavigate,
}: ScenarioLabProps) {
  if (!simulation || !simulation.synthesis) {
    return (
      <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-10 text-center space-y-4">
        <SlidersHorizontal className="w-8 h-8 text-[#9B87F5] mx-auto" />
        <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
          Scenario Lab Awaits Completed Synthesis
        </h2>
        <p className="text-sm text-[#A0A3B5] max-w-md mx-auto">
          Run a decision simulation or load a demonstration case first so counterfactual scenarios and Decision Fragility Index calculations can populate.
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

  const controls = simulation.scenarioControls;
  const synthesis = simulation.synthesis;

  // Instant deterministic TypeScript calculations (never calls Gemini on slider movement)
  const dfi = calculateDfi(synthesis.dfiBaseInputs, controls);
  const projections = computeDeterministicScenarios(simulation.input, controls);

  const dfiChartData = [
    {
      name: 'Financial Stress (30%)',
      score: dfi.components.financialStress,
      weighted: dfi.weightedContributions.financialStress,
      color: '#D6B77C',
    },
    {
      name: 'Operational Risk (25%)',
      score: dfi.components.operationalRisk,
      weighted: dfi.weightedContributions.operationalRisk,
      color: '#9B87F5',
    },
    {
      name: 'Agent Conflict (20%)',
      score: dfi.components.conflictRisk,
      weighted: dfi.weightedContributions.conflictRisk,
      color: '#F08080',
    },
    {
      name: 'Evidence Gap (15%)',
      score: dfi.components.evidenceGap,
      weighted: dfi.weightedContributions.evidenceGap,
      color: '#F5BC62',
    },
    {
      name: 'Stakeholder Risk (10%)',
      score: dfi.components.stakeholderRisk,
      weighted: dfi.weightedContributions.stakeholderRisk,
      color: '#45C9A5',
    },
  ];

  const scenarioBarData = projections.metrics.map((m) => ({
    name: m.label,
    capitalCostLakhs: Number((m.projectedCapitalCost / 100000).toFixed(1)),
    annualNetLakhs: Number((m.projectedAnnualNetBenefit / 100000).toFixed(1)),
    twoYearNetLakhs: Number((m.projected24MonthNetValue / 100000).toFixed(1)),
  }));

  const dfiColor =
    dfi.classification === 'Resilient'
      ? '#45C9A5'
      : dfi.classification === 'Manageable'
      ? '#D6B77C'
      : dfi.classification === 'Fragile'
      ? '#F5BC62'
      : '#F08080';

  const handleReset = () => {
    onUpdateControls({
      budgetOverrunPct: 0,
      revenueShortfallPct: 0,
      implementationDelayMonths: 0,
      riskTolerance: simulation.input.riskTolerance,
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#A0A3B5]">
            <span className="font-mono text-[#9B87F5]">{simulation.id}</span>
            <span aria-hidden="true">·</span>
            <span>Deterministic Stress Testing & Counterfactual Analysis</span>
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#F2F0F7] mt-1">
            Scenario Lab: {simulation.input.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#171925] text-[#A0A3B5] hover:text-[#F2F0F7] border border-[#2E3043] whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Sliders</span>
          </button>
          <button
            type="button"
            onClick={onReEvaluateWithAi}
            disabled={isReEvaluating}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7] disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReEvaluating ? 'animate-spin' : ''}`} />
            <span>{isReEvaluating ? 'Re-evaluating...' : 'Re-evaluate with AI'}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('decision-passport')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-[#D6B77C] text-[#0D0E17] hover:bg-[#E2C995] whitespace-nowrap"
          >
            <span>Decision Passport</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* Interactive Controls + Live Deterministic DFI Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Stress-Test Sliders */}
        <section className="xl:col-span-5 bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-6">
          <div>
            <h2 className="font-display text-base font-semibold text-[#F2F0F7]">
              Adverse Stress Parameters
            </h2>
            <p className="text-xs text-[#A0A3B5] mt-1">
              Sliders recalculate financial projections and the Decision Fragility Index instantaneously in TypeScript without calling Gemini.
            </p>
          </div>

          <div className="space-y-5">
            {/* Budget Overrun */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-overrun" className="font-medium text-[#F2F0F7]">
                  Budget Overrun Percentage
                </label>
                <span className="font-mono font-semibold text-[#D6B77C] tabular-nums">
                  +{controls.budgetOverrunPct}%
                </span>
              </div>
              <input
                id="slider-overrun"
                type="range"
                min={0}
                max={60}
                step={5}
                value={controls.budgetOverrunPct}
                onChange={(e) =>
                  onUpdateControls({
                    ...controls,
                    budgetOverrunPct: Number(e.target.value),
                  })
                }
                className="w-full dt-slider"
              />
              <div className="flex justify-between text-[11px] text-[#A0A3B5] font-mono">
                <span>0%</span>
                <span>+30%</span>
                <span>+60%</span>
              </div>
            </div>

            {/* Revenue / Benefit Shortfall */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-shortfall" className="font-medium text-[#F2F0F7]">
                  Revenue / Benefit Shortfall Percentage
                </label>
                <span className="font-mono font-semibold text-[#F5BC62] tabular-nums">
                  -{controls.revenueShortfallPct}%
                </span>
              </div>
              <input
                id="slider-shortfall"
                type="range"
                min={0}
                max={50}
                step={5}
                value={controls.revenueShortfallPct}
                onChange={(e) =>
                  onUpdateControls({
                    ...controls,
                    revenueShortfallPct: Number(e.target.value),
                  })
                }
                className="w-full dt-slider"
              />
              <div className="flex justify-between text-[11px] text-[#A0A3B5] font-mono">
                <span>0%</span>
                <span>-25%</span>
                <span>-50%</span>
              </div>
            </div>

            {/* Implementation Delay */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="slider-delay" className="font-medium text-[#F2F0F7]">
                  Implementation Delay
                </label>
                <span className="font-mono font-semibold text-[#9B87F5] tabular-nums">
                  +{controls.implementationDelayMonths} months
                </span>
              </div>
              <input
                id="slider-delay"
                type="range"
                min={0}
                max={12}
                step={1}
                value={controls.implementationDelayMonths}
                onChange={(e) =>
                  onUpdateControls({
                    ...controls,
                    implementationDelayMonths: Number(e.target.value),
                  })
                }
                className="w-full dt-slider"
              />
              <div className="flex justify-between text-[11px] text-[#A0A3B5] font-mono">
                <span>0m</span>
                <span>+6m</span>
                <span>+12m</span>
              </div>
            </div>

            {/* Risk Tolerance */}
            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#F2F0F7]">
                Organisational Risk Tolerance
              </span>
              <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#0D0E17] border border-[#2E3043] rounded-lg">
                {(['low', 'medium', 'high'] as RiskTolerance[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() =>
                      onUpdateControls({
                        ...controls,
                        riskTolerance: level,
                      })
                    }
                    className={`py-2 text-xs font-medium rounded-md capitalize transition-colors ${
                      controls.riskTolerance === level
                        ? 'bg-[#202233] text-[#D6B77C] border border-[#2E3043]'
                        : 'text-[#A0A3B5] hover:text-[#F2F0F7]'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#2E3043] flex items-start gap-2.5 text-xs text-[#A0A3B5]">
            <Info className="w-4 h-4 text-[#D6B77C] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Projected figures are assumption-based estimates derived from{' '}
              <span className="font-mono text-[#F2F0F7]">
                {formatInr(projections.baselines.budgetInr)}
              </span>{' '}
              baseline budget and{' '}
              <span className="font-mono text-[#F2F0F7]">
                {projections.baselines.timelineMonths} months
              </span>{' '}
              target schedule—not guaranteed future outcomes.
            </p>
          </div>
        </section>

        {/* Transparent Decision Fragility Index (DFI) Card */}
        <section className="xl:col-span-7 bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[#2E3043]">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F2F0F7]">
                Decision Fragility Index (DFI)
              </h2>
              <p className="text-xs text-[#A0A3B5] mt-1">
                Experimental deterministic heuristic measuring sensitivity to uncertainty and adverse variance.
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <div className="flex sm:justify-end items-baseline gap-2">
                <span
                  className="font-mono text-3xl font-semibold tabular-nums"
                  style={{ color: dfiColor }}
                >
                  {dfi.score}
                </span>
                <span className="font-mono text-xs text-[#A0A3B5]">/ 100</span>
              </div>
              <p className="text-xs font-semibold mt-0.5" style={{ color: dfiColor }}>
                Classification: {dfi.classification}
              </p>
            </div>
          </div>

          {/* Transparent Formula Breakdown */}
          <div className="p-3.5 rounded-lg bg-[#0D0E17] border border-[#2E3043] font-mono text-[11px] sm:text-xs text-[#A0A3B5] overflow-x-auto">
            <span className="text-[#F2F0F7] font-semibold">DFI</span> = 0.30×
            <span className="text-[#D6B77C]">{dfi.components.financialStress}</span> + 0.25×
            <span className="text-[#9B87F5]">{dfi.components.operationalRisk}</span> + 0.20×
            <span className="text-[#F08080]">{dfi.components.conflictRisk}</span> + 0.15×
            <span className="text-[#F5BC62]">{dfi.components.evidenceGap}</span> + 0.10×
            <span className="text-[#45C9A5]">{dfi.components.stakeholderRisk}</span> ={' '}
            <span className="text-[#F2F0F7] font-semibold">{dfi.score}</span>
          </div>

          {/* DFI Components Bar Chart */}
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dfiChartData}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#2E3043" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#A0A3B5', fontSize: 11 }}
                  axisLine={{ stroke: '#2E3043' }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  tick={{ fill: '#F2F0F7', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(155, 135, 245, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#202233',
                    border: '1px solid #2E3043',
                    borderRadius: '8px',
                    color: '#F2F0F7',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown, _name: unknown, props: { payload?: { weighted?: number } }) => [
                    `${value}/100 (Weighted: +${props?.payload?.weighted ?? 0})`,
                    'Component Score',
                  ]}
                />
                <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={18}>
                  {dfiChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-[#A0A3B5] pt-2 border-t border-[#2E3043]">
            <div>
              <span className="text-[#45C9A5] font-semibold">0–25:</span> Resilient
            </div>
            <div>
              <span className="text-[#D6B77C] font-semibold">26–50:</span> Manageable
            </div>
            <div>
              <span className="text-[#F5BC62] font-semibold">51–75:</span> Fragile
            </div>
            <div>
              <span className="text-[#F08080] font-semibold">76–100:</span> Critical
            </div>
          </div>
        </section>
      </div>

      {/* Deterministic Scenario Financial Chart & Metrics Table */}
      <section className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
              Counterfactual Financial Stress Comparison (Estimates in INR Lakhs)
            </h2>
            <p className="text-xs text-[#A0A3B5] mt-0.5">
              Updates instantaneously with stress sliders. All values are heuristic estimates based on stated assumptions.
            </p>
          </div>
        </div>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={scenarioBarData}
              margin={{ top: 10, right: 20, left: 4, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#2E3043" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#F2F0F7', fontSize: 12 }}
                axisLine={{ stroke: '#2E3043' }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#A0A3B5', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${v}L`}
              />
              <ReferenceLine y={0} stroke="#A0A3B5" strokeOpacity={0.4} />
              <Tooltip
                cursor={{ fill: 'rgba(155, 135, 245, 0.08)' }}
                contentStyle={{
                  backgroundColor: '#202233',
                  border: '1px solid #2E3043',
                  borderRadius: '8px',
                  color: '#F2F0F7',
                  fontSize: '12px',
                }}
                formatter={(value: unknown) => [`₹${value} Lakhs`, '']}
              />
              <Bar
                dataKey="capitalCostLakhs"
                name="Projected Capital Cost"
                fill="#9B87F5"
                radius={[4, 4, 0, 0]}
                maxBarSize={44}
              />
              <Bar
                dataKey="annualNetLakhs"
                name="Projected Annual Net Benefit"
                fill="#45C9A5"
                radius={[4, 4, 0, 0]}
                maxBarSize={44}
              />
              <Bar
                dataKey="twoYearNetLakhs"
                name="Est. 24-Month Cumulative Net"
                fill="#D6B77C"
                radius={[4, 4, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#2E3043] text-[#A0A3B5]">
                <th className="py-2.5 pr-4 font-medium">Scenario</th>
                <th className="py-2.5 px-4 font-medium text-right">Est. Capital Cost</th>
                <th className="py-2.5 px-4 font-medium text-right">Est. Annual Net Benefit</th>
                <th className="py-2.5 px-4 font-medium text-right">Est. 24-Mo Net Value</th>
                <th className="py-2.5 px-4 font-medium text-right">Effective Timeline</th>
                <th className="py-2.5 pl-4 font-medium text-right">Est. Payback</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2E3043] font-mono tabular-nums">
              {projections.metrics.map((m) => (
                <tr key={m.scenarioId}>
                  <td className="py-3 pr-4 font-sans font-semibold text-[#F2F0F7]">
                    {m.label}
                  </td>
                  <td className="py-3 px-4 text-right text-[#F2F0F7]">
                    {formatInrCompact(m.projectedCapitalCost)}
                  </td>
                  <td
                    className={`py-3 px-4 text-right ${
                      m.projectedAnnualNetBenefit >= 0
                        ? 'text-[#45C9A5]'
                        : 'text-[#F08080]'
                    }`}
                  >
                    {formatInrCompact(m.projectedAnnualNetBenefit)}
                  </td>
                  <td
                    className={`py-3 px-4 text-right ${
                      m.projected24MonthNetValue >= 0
                        ? 'text-[#D6B77C]'
                        : 'text-[#F08080]'
                    }`}
                  >
                    {formatInrCompact(m.projected24MonthNetValue)}
                  </td>
                  <td className="py-3 px-4 text-right text-[#A0A3B5]">
                    {m.effectiveTimelineMonths} mo
                  </td>
                  <td className="py-3 pl-4 text-right text-[#F2F0F7]">
                    {m.estimatedPaybackMonths
                      ? `~${m.estimatedPaybackMonths} mo`
                      : 'No payback'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Three Counterfactual Scenario Cards */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
          Counterfactual Scenario Narratives
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {(Array.isArray(synthesis.scenarios) ? synthesis.scenarios : []).map((sc) => {
            const accent =
              sc.id === 'optimistic'
                ? '#45C9A5'
                : sc.id === 'baseline'
                ? '#D6B77C'
                : '#F08080';
            const assumptions = Array.isArray(sc.explicitAssumptions)
              ? sc.explicitAssumptions
              : [];
            const majorRisks = Array.isArray(sc.majorRisks) ? sc.majorRisks : [];

            return (
              <article
                key={sc.id}
                className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="pb-3 border-b border-[#2E3043]">
                    <p className="text-xs font-semibold" style={{ color: accent }}>
                      {sc.id === 'optimistic'
                        ? 'Upside Trajectory'
                        : sc.id === 'baseline'
                        ? 'Central Estimate'
                        : 'Downside Stress'}
                    </p>
                    <h3 className="font-display text-base font-semibold text-[#F2F0F7] mt-0.5">
                      {sc.label}
                    </h3>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#A0A3B5]">
                      Estimated Cost Impact
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#F2F0F7] leading-relaxed">
                      {sc.estimatedCostImpact}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#A0A3B5]">
                      Expected Operational Outcome
                    </p>
                    <p className="text-xs sm:text-[13px] text-[#A0A3B5] leading-relaxed">
                      {sc.expectedOperationalOutcome}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#A0A3B5]">
                      Explicit Assumptions
                    </p>
                    <ul className="space-y-1 text-xs text-[#A0A3B5] leading-relaxed">
                      {assumptions.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#A0A3B5]">Major Risks</p>
                    <ul className="space-y-1 text-xs text-[#F5BC62]/90 leading-relaxed">
                      {majorRisks.map((item, idx) => (
                        <li key={idx}>• {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#A0A3B5]">
                      Stakeholder Impact
                    </p>
                    <p className="text-xs text-[#A0A3B5] leading-relaxed">
                      {sc.stakeholderImpact}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#2E3043]">
                  <p className="text-[11px] font-semibold text-[#D6B77C]">
                    Recommended Action
                  </p>
                  <p className="text-xs text-[#F2F0F7] mt-1 leading-relaxed">
                    {sc.recommendedAction}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Three Decision Alternatives Comparison */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-[#F2F0F7]">
          Decision Alternatives Comparison
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {(Array.isArray(synthesis.alternatives) ? synthesis.alternatives : []).map((alt) => {
            const det = projections.alternatives.find((a) => a.id === alt.id);
            const isPreferred = synthesis.recommendedAlternative === alt.id;
            const pros = Array.isArray(alt.pros) ? alt.pros : [];
            const cons = Array.isArray(alt.cons) ? alt.cons : [];

            return (
              <article
                key={alt.id}
                className={`bg-[#171925] rounded-xl p-6 space-y-4 border ${
                  isPreferred ? 'border-[#D6B77C]' : 'border-[#2E3043]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="capitalize font-medium text-[#A0A3B5]">
                      Context Fit:{' '}
                      <span
                        className={
                          alt.fitForCurrentContext === 'strong'
                            ? 'text-[#45C9A5] font-semibold'
                            : alt.fitForCurrentContext === 'moderate'
                            ? 'text-[#D6B77C] font-semibold'
                            : 'text-[#F08080] font-semibold'
                        }
                      >
                        {alt.fitForCurrentContext}
                      </span>
                    </span>
                    {isPreferred && (
                      <span className="inline-flex items-center gap-1 text-[#D6B77C] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Recommended Path
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#F2F0F7]">
                    {alt.label}
                  </h3>
                  <p className="text-xs text-[#A0A3B5] leading-relaxed">
                    {alt.description}
                  </p>
                </div>

                {det && (
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-[#0D0E17] border border-[#2E3043] text-xs">
                    <div>
                      <p className="text-[#A0A3B5]">Est. Capital at Risk</p>
                      <p className="font-mono font-semibold text-[#F2F0F7] mt-0.5 tabular-nums">
                        {formatInrCompact(det.capitalAtRisk)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#A0A3B5]">Time to Value</p>
                      <p className="font-mono font-semibold text-[#F2F0F7] mt-0.5">
                        {alt.timeToValue}
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#45C9A5] mb-1">Strengths</p>
                    <ul className="space-y-1 text-[#A0A3B5]">
                      {pros.map((p, idx) => (
                        <li key={idx}>+ {p}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold text-[#F08080] mb-1">Trade-offs</p>
                    <ul className="space-y-1 text-[#A0A3B5]">
                      {cons.map((c, idx) => (
                        <li key={idx}>− {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
