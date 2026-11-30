import {
  AGENT_METADATA,
  METHODOLOGY_VERSION,
  type AdversarialReview,
  type AgentAnalysis,
  type AgentExecutionSlot,
  type AgentRole,
  type DecisionInput,
  type DecisionSimulation,
  type DecisionSynthesis,
} from './types.ts';

export interface SampleCaseDefinition {
  id: string;
  shortTitle: string;
  category: string;
  input: DecisionInput;
  offlineAgents: Record<AgentRole, AgentAnalysis>;
  offlineAdversarial: AdversarialReview;
  offlineSynthesis: DecisionSynthesis;
}

export const SAMPLE_CASES: SampleCaseDefinition[] = [
  {
    id: 'manufacturing-expansion',
    shortTitle: 'Manufacturing Expansion',
    category: 'Capital Investment',
    input: {
      sampleCaseId: 'manufacturing-expansion',
      title: 'Second Production Facility Capital Expansion',
      businessContext:
        'A mid-sized precision components manufacturer operating at 88% capacity at its single plant is evaluating whether to invest in a second production facility. Existing debt service consumes a significant portion of quarterly free cash flow, and demand forecasts from top industrial accounts remain sensitive to macro order cycles.',
      industry: 'Industrial Manufacturing',
      organizationSize: 'Mid-sized Enterprise (180 employees)',
      proposedAction:
        'Invest INR 50,00,000 to lease, equip, and commission a second production facility within six months to capture projected incremental orders.',
      primaryObjective:
        'Increase production throughput and capture INR 35,00,000 in expected annual incremental revenue while maintaining delivery reliability.',
      availableBudget: 'INR 50,00,000',
      implementationTimeline: '6 months',
      knownConstraints:
        'Limited technical workforce in the target zone; uncertain customer demand beyond 2 anchor contracts; existing debt obligations limiting liquidity headroom; potential machinery and raw-material supply-chain delays.',
      keyAssumptions:
        'Expected annual incremental revenue of INR 35,00,000; estimated annual incremental operating cost of INR 18,00,000; facility commissioning completes in 6 months without equipment customs delays; at least 75% utilisation reached by month 9.',
      stakeholdersAffected: 'Employees, Investors, Suppliers, Customers',
      riskTolerance: 'medium',
      supportingEvidence:
        'Internal plant utilisation averaged 88% over the last 3 quarters. Two anchor customers expressed non-binding interest in 30% higher order volumes. Current debt service coverage ratio requires keeping at least INR 12,00,000 in operating cash reserves.',
      supportingEvidenceFileName: '',
      budgetAmountInr: 5000000,
      expectedAnnualBenefitInr: 3500000,
      expectedAnnualOperatingCostInr: 1800000,
      timelineMonths: 6,
    },
    offlineAgents: {
      financial: {
        agentRole: 'financial',
        agentName: 'Financial Intelligence Agent',
        feasibilityScore: 54,
        summary:
          'At baseline assumptions (INR 50,00,000 CapEx generating INR 17,00,000 annual net contribution), simple post-launch payback is roughly 2.9 years plus a 6-month build period. However, existing debt obligations and non-binding customer demand create severe downside liquidity exposure if utilisation lags.',
        keyFindings: [
          'Stated incremental contribution margin is INR 17,00,000/year (INR 35,00,000 revenue minus INR 18,00,000 operating cost), implying ~35 months post-commissioning payback before financing charges.',
          'Committed upfront outlay of INR 50,00,000 leaves minimal buffer against the INR 12,00,000 cash reserve threshold if equipment commissioning slips.',
          'A 20% demand shortfall compresses annual net contribution to INR 10,00,000, extending payback beyond 5 years and straining existing debt covenants.',
        ],
        evidenceReferences: [
          'Available budget: INR 50,00,000 against INR 35,00,000 projected incremental revenue and INR 18,00,000 incremental OpEx.',
          'Supporting evidence notes existing debt service requires maintaining INR 12,00,000 operating cash reserve.',
          'Anchor customer interest is explicitly described as non-binding.',
        ],
        identifiedAssumptions: [
          'Assumes 75% utilisation is achieved within 3 months of launch without price discounting.',
          'Assumes zero working-capital spike for initial raw-material inventory.',
          'Assumes no machinery cost escalation or foreign-exchange variance during procurement.',
        ],
        missingInformation: [
          'Exact interest rate, amortisation schedule, and covenant triggers on existing debt.',
          'Working-capital funding requirement for first 90 days of new-plant inventory and receivables.',
          'Breakdown of fixed versus variable share inside the INR 18,00,000 annual operating cost.',
        ],
        riskItems: [
          {
            title: 'Cash-Flow Liquidity Squeeze',
            description:
              'A 2–3 month commissioning delay combined with debt repayments could breach minimum operating cash reserves.',
            severity: 'high',
            likelihood: 'high',
          },
          {
            title: 'Non-Binding Demand Erosion',
            description:
              'If anchor customers do not convert indicative interest into take-or-pay contracts, fixed lease and payroll costs erode parent-plant margins.',
            severity: 'high',
            likelihood: 'medium',
          },
        ],
        recommendedMitigations: [
          'Secure binding minimum-volume agreements covering at least 50% of projected incremental output before releasing CapEx.',
          'Structure facility expansion in two modular lines (Phase 1 ~INR 28,00,000) to protect cash reserves.',
          'Establish a dedicated 15% contingency reserve and model 90-day working-capital float.',
        ],
        recommendation: 'proceed_with_conditions',
      },
      operational: {
        agentRole: 'operational',
        agentName: 'Operational Intelligence Agent',
        feasibilityScore: 48,
        summary:
          'A 6-month timeline to lease, equip, staff, and qualify a second production plant is aggressive given limited local technical talent and potential supply-chain delays. Immediate full-scale commissioning carries high execution bottleneck risk.',
        keyFindings: [
          'Commissioning industrial machinery, utilities, quality testing, and vendor onboarding typically exceeds 6 months when supply-chain lead times are volatile.',
          'Transferring senior technicians from the primary plant (currently at 88% utilisation) risks degrading primary-plant output and customer SLAs.',
          'Supplier redundancy for raw materials across two geographically separated sites is not yet established.',
        ],
        evidenceReferences: [
          'Primary plant is already operating at 88% utilisation over the last 3 quarters.',
          'Known constraints cite limited technical workforce and potential supply-chain delays.',
          'Proposed implementation timeline is 6 months.',
        ],
        identifiedAssumptions: [
          'Assumes machinery vendors can deliver and calibrate lines within 12–16 weeks.',
          'Assumes qualified technicians can be hired and certified before commercial production starts.',
        ],
        missingInformation: [
          'Vendor lead-time quotations and installation SLAs for critical machinery.',
          'Whether current plant capacity can first be extended via a third shift or debottlenecking.',
          'Preventive maintenance and spare-parts sharing plan between both sites.',
        ],
        riskItems: [
          {
            title: 'Primary Plant Productivity Cannibalisation',
            description:
              'Pulling experienced supervisors to ramp the second facility may reduce primary-plant yield below 80%.',
            severity: 'high',
            likelihood: 'high',
          },
          {
            title: 'Machinery & Supply-Chain Slippage',
            description:
              'Equipment delivery delays would trigger idle facility lease payments without offsetting output.',
            severity: 'medium',
            likelihood: 'high',
          },
        ],
        recommendedMitigations: [
          'Audit debottlenecking and shift-extension options at Plant 1 before committing to a second site.',
          'Lock fixed delivery penalty clauses with equipment suppliers prior to signing the facility lease.',
          'Begin recruiting and cross-training technical leads 90 days ahead of equipment arrival.',
        ],
        recommendation: 'defer',
      },
      governance: {
        agentRole: 'governance',
        agentName: 'Governance & Compliance Agent',
        feasibilityScore: 62,
        summary:
          'Establishing a second industrial facility introduces zoning, factory licensing, environmental clearance, lender consent, and workplace safety requirements that must be verified by qualified legal and compliance counsel before lease execution.',
        keyFindings: [
          'Existing debt agreements frequently include negative-pledge or CapEx-limit clauses requiring formal lender consent prior to major capital outlays.',
          'New manufacturing premises require site-specific industrial permits, fire-safety approvals, and occupational health readiness—exact statutory timelines require local professional verification.',
          'Customer quality-audit recertification may be required contractually before shipping components from a newly commissioned site.',
        ],
        evidenceReferences: [
          'Known constraints identify existing debt obligations.',
          'Stakeholders include investors, suppliers, and enterprise industrial customers.',
        ],
        identifiedAssumptions: [
          'Assumes the target facility has compatible industrial zoning and utility clearances.',
          'Assumes customer contracts permit production relocation without formal re-qualification.',
        ],
        missingInformation: [
          'Review of existing loan covenants regarding new leases or capital expenditure caps (requires legal verification).',
          'Local industrial licensing, environmental, and occupational safety approval timelines (requires qualified compliance counsel).',
          'Customer contract clauses governing manufacturing site changes.',
        ],
        riskItems: [
          {
            title: 'Loan Covenant Technical Breach',
            description:
              'Undisclosed CapEx or lease obligations could breach existing lender covenants if consent is omitted.',
            severity: 'high',
            likelihood: 'medium',
          },
          {
            title: 'Permitting & Customer Qualification Delay',
            description:
              'Unverified statutory inspections or customer quality audits could halt shipments after plant completion.',
            severity: 'medium',
            likelihood: 'medium',
          },
        ],
        recommendedMitigations: [
          'Obtain written lender review and consent regarding CapEx and lease commitments before signing.',
          'Commission a qualified local compliance audit for industrial, safety, and environmental clearances.',
          'Confirm customer site-qualification requirements in writing during commercial negotiations.',
        ],
        recommendation: 'proceed_with_conditions',
      },
      human: {
        agentRole: 'human',
        agentName: 'Human & Societal Impact Agent',
        feasibilityScore: 60,
        summary:
          'The expansion can create skilled regional employment if paced responsibly, but rushing a 6-month ramp with a scarce technical workforce risks operator fatigue, safety shortcuts, and morale strain among existing employees.',
        keyFindings: [
          'Existing staff at the primary facility (88% utilisation) face burnout risk if required to cover overtime while mentoring new-site hires.',
          'Local technical workforce scarcity increases reliance on rapid onboarding, elevating workplace safety and quality-training risks.',
          'Transparent communication with existing employees is essential so the second facility is seen as growth rather than job relocation.',
        ],
        evidenceReferences: [
          'Known constraints cite limited technical workforce.',
          'Stakeholders explicitly include employees, suppliers, and customers.',
        ],
        identifiedAssumptions: [
          'Assumes local recruitment can fill specialised operator roles without destabilising existing pay parity.',
          'Assumes onboarding and safety training can be compressed into the 6-month window.',
        ],
        missingInformation: [
          'Workforce commute, shift structure, and safety-training duration for new hires.',
          'Retention plan and workload relief for senior technicians asked to support commissioning.',
        ],
        riskItems: [
          {
            title: 'Workforce Fatigue & Safety Exposure',
            description:
              'Compressed commissioning timelines with stretched technicians increase occupational safety incidents and attrition.',
            severity: 'high',
            likelihood: 'medium',
          },
          {
            title: 'Internal Equity & Morale Friction',
            description:
              'Offering premium hiring rates at the new site without reviewing existing staff compensation could trigger turnover at Plant 1.',
            severity: 'medium',
            likelihood: 'medium',
          },
        ],
        recommendedMitigations: [
          'Design a structured apprenticeship and safety-certification runway ahead of launch.',
          'Protect Plant 1 staff capacity with temporary shift backfill and clear leadership incentives.',
          'Publish an employee town-hall roadmap clarifying job security and career progression across both sites.',
        ],
        recommendation: 'proceed_with_conditions',
      },
    },
    offlineAdversarial: {
      overallTensionSummary:
        'Independent specialist assessments do not reach consensus for an immediate 6-month full buildout. While Governance and Human Impact support conditional progress with safeguards, Operational Intelligence recommends deferral due to talent scarcity and timeline compression, and Financial Intelligence flags severe downside covenant risk from non-binding demand.',
      consensusReached: false,
      conflicts: [
        {
          id: 'conf-mfg-1',
          agentsInvolved: ['Financial Intelligence Agent', 'Operational Intelligence Agent'],
          conflictDescription:
            'Financial payback relies on hitting 75% utilisation within 9 months, whereas Operational analysis shows a 6-month buildout is unrealistic and pulling leads from Plant 1 could reduce existing revenue.',
          supportingAgentFindings: [
            'Financial model requires steady INR 35,00,000/yr incremental sales shortly after month 6.',
            'Operational analysis warns machinery procurement and technician hiring realistically exceed 6 months and risk cannibalising Plant 1.',
          ],
          severity: 'high',
          proposedResolution:
            'Adopt a phased expansion preceded by a 90-day Plant 1 debottlenecking review and signed equipment lead-time guarantees.',
        },
        {
          id: 'conf-mfg-2',
          agentsInvolved: ['Financial Intelligence Agent', 'Human & Societal Impact Agent'],
          conflictDescription:
            'Keeping operating costs capped at INR 18,00,000/yr conflicts with the hiring, safety training, and compensation parity investments needed to attract scarce technicians safely.',
          supportingAgentFindings: [
            'Financial projections assume tight OpEx discipline of INR 18,00,000/yr.',
            'Human Impact highlights recruitment scarcity, safety-certification runways, and Plant 1 pay-parity pressures.',
          ],
          severity: 'medium',
          proposedResolution:
            'Re-baseline year-one operating costs by 10–15% to include formal training and retention budgets before final board sign-off.',
        },
        {
          id: 'conf-mfg-3',
          agentsInvolved: ['Operational Intelligence Agent', 'Governance & Compliance Agent'],
          conflictDescription:
            'Fast-tracking lease execution to meet the 6-month target risks committing capital before lender covenant consent and site-specific regulatory clearances are confirmed.',
          supportingAgentFindings: [
            'Operational urgency pushes early lease and equipment commitments.',
            'Governance identifies mandatory pre-commitment lender review and site compliance clearances.',
          ],
          severity: 'high',
          proposedResolution:
            'Make lease execution and machinery down-payments legally contingent on written lender consent and preliminary site clearance.',
        },
      ],
      unsupportedAssumptions: [
        'Non-binding customer interest is treated as bankable incremental revenue of INR 35,00,000/yr.',
        'Zero working-capital reserve is budgeted for initial raw-material stock and 60–90 day receivable cycles.',
        'Assumes 6-month end-to-end commissioning without verified vendor lead times.',
      ],
      overlookedRisks: [
        'Opportunity cost of tying up INR 50,00,000 in fixed assets if Plant 1 shift expansion could unlock 20–25% capacity at a fraction of the cost.',
        'Customer re-qualification audits could delay invoicing even after machinery is physically installed.',
      ],
      ignoredDependencies: [
        'Existing lender consent sits on the critical path ahead of lease signing.',
        'Senior technician availability couples Plant 1 continuity directly to Plant 2 commissioning.',
      ],
      informationRequiringVerification: [
        'Binding customer volume commitments or letters of intent with minimum off-take terms.',
        'Written lender covenant review and working-capital credit line headroom.',
        'Verified machinery delivery schedules and local industrial licensing timelines.',
        'Plant 1 third-shift or automation debottlenecking feasibility study.',
      ],
    },
    offlineSynthesis: {
      recommendedDecision: 'proceed_with_conditions',
      recommendedAlternative: 'phased',
      executiveSummary:
        'Do not execute an immediate full INR 50,00,000 six-month buildout under current unverified demand and liquidity constraints. Instead, transition to a gated, phased expansion strategy: first validate lender covenants, convert non-binding customer interest into minimum-volume commitments, and test Plant 1 debottlenecking; then commission Phase 1 modular capacity over 9 months with a protected cash buffer.',
      overallFeasibility: 56,
      dfiBaseInputs: {
        financialStress: 64,
        operationalRisk: 68,
        conflictRisk: 58,
        evidenceGap: 62,
        stakeholderRisk: 46,
      },
      keyReasons: [
        'Existing debt obligations and non-binding demand expose the firm to liquidity stress if commissioning slips beyond 6 months.',
        'Operational and Human Impact agents both identify severe technical-workforce bottlenecks that could harm Plant 1 continuity.',
        'A phased modular rollout cuts initial capital at risk by ~40% while preserving upside if anchor orders materialise.',
      ],
      majorUnresolvedRisks: [
        'Unverified existing debt covenant clauses could restrict new CapEx or lease obligations.',
        'Anchor customer demand remains non-binding, leaving fixed lease costs exposed.',
        'Machinery supply-chain lead times and local permitting timelines are not yet contracted.',
      ],
      conditionsRequired: [
        'Secure binding customer contracts covering at least 50% of projected incremental revenue.',
        'Obtain written lender consent and verify a 90-day working-capital buffer beyond the INR 12,00,000 cash floor.',
        'Complete a 30-day Plant 1 debottlenecking audit and lock supplier installation SLAs.',
        'Verify local industrial, environmental, and safety clearances via qualified compliance counsel.',
      ],
      scenarios: [
        {
          id: 'optimistic',
          label: 'Optimistic Scenario',
          explicitAssumptions: [
            'Both anchor customers sign 24-month supply contracts within 45 days.',
            'Equipment arrives on schedule and local technicians are hired within 90 days.',
            'Plant 2 reaches 85% utilisation by month 9 with steady margins.',
          ],
          estimatedCostImpact: 'INR 47,00,000–50,00,000 total CapEx; operating costs stay near INR 16,50,000/yr.',
          expectedOperationalOutcome:
            'Smooth parallel throughput adds 40% total capacity with no Plant 1 disruption.',
          majorRisks: [
            'Rapid scaling still stresses quality-control supervision during quarters 2 and 3.',
          ],
          stakeholderImpact:
            'Strong investor confidence, new regional technical jobs, and improved delivery lead times for customers.',
          recommendedAction:
            'Proceed with Phase 1 immediately and trigger Phase 2 expansion once utilisation passes 75%.',
        },
        {
          id: 'baseline',
          label: 'Baseline Scenario',
          explicitAssumptions: [
            'Modest 2-month commissioning slippage due to permitting and equipment calibration.',
            'Demand materialises at ~85–100% of stated forecast with gradual ramp over 6 months.',
            'Training and retention spend raises year-one OpEx modestly above initial estimates.',
          ],
          estimatedCostImpact: 'INR 50,00,000–55,00,000 CapEx with ~36–42 month cumulative payback.',
          expectedOperationalOutcome:
            'Capacity expands reliably under a phased 9-month schedule while preserving Plant 1 SLAs.',
          majorRisks: [
            'Tight liquidity during months 5–9 requires disciplined working-capital management.',
            'Technical recruitment delays require cross-training backfill.',
          ],
          stakeholderImpact:
            'Manageable transition for employees and customers if proactive communication and safety training are funded.',
          recommendedAction:
            'Execute Phased Implementation after satisfying all four pre-commitment conditions.',
        },
        {
          id: 'adverse',
          label: 'Adverse Scenario',
          explicitAssumptions: [
            'One anchor customer defers orders by 6 months due to market slowdown.',
            'Machinery customs and permitting delays push launch to month 9–10 (+18% CapEx overrun).',
            'Plant 1 yields dip temporarily while supervisors troubleshoot Plant 2.',
          ],
          estimatedCostImpact:
            'INR 59,00,000+ CapEx with annual net contribution falling below INR 7,50,000, breaching cash reserve floors.',
          expectedOperationalOutcome:
            'Under-utilised second site absorbs management focus and creates cash-flow distress alongside debt service.',
          majorRisks: [
            'Potential debt covenant breach and emergency working-capital borrowing.',
            'Technician turnover and delayed customer shipments across both plants.',
          ],
          stakeholderImpact:
            'High stress on investors, creditors, and employees; possible hiring freeze or shift cuts.',
          recommendedAction:
            'Defer physical plant lease; fulfil near-term demand through Plant 1 shift extensions or vetted contract manufacturing.',
        },
      ],
      alternatives: [
        {
          id: 'immediate',
          label: 'Implement Immediately (Full 6-Month Buildout)',
          description:
            'Commit full INR 50,00,000 upfront to lease and commission the complete second facility in one 6-month push.',
          estimatedUpfrontExposure: 'INR 50,00,000 + working capital',
          timeToValue: '6–9 months (high slippage risk)',
          pros: [
            'Fastest theoretical capture of full incremental order volume.',
            'Single procurement negotiation for full machinery package.',
          ],
          cons: [
            'Highest cash-reserve and debt-covenant exposure.',
            'Severe risk of cannibalising Plant 1 supervision and technician safety.',
          ],
          fitForCurrentContext: 'weak',
        },
        {
          id: 'phased',
          label: 'Implement in Phases (Gated Modular Rollout)',
          description:
            'Validate lender consent and anchor contracts first, deploy Phase 1 modular line (~58% CapEx) over 8–9 months, and unlock Phase 2 on hitting 75% utilisation.',
          estimatedUpfrontExposure: 'INR 28,00,000–30,00,000 Phase 1',
          timeToValue: '8–10 months (controlled risk)',
          pros: [
            'Protects the INR 12,00,000 operating cash reserve and debt covenants.',
            'Creates realistic runway for technical hiring, safety training, and customer qualification.',
          ],
          cons: [
            'Slightly higher per-unit equipment mobilisation cost across two phases.',
            'Delays peak revenue capture by 2–3 months.',
          ],
          fitForCurrentContext: 'strong',
        },
        {
          id: 'defer',
          label: 'Defer Expansion / Optimise Plant 1',
          description:
            'Hold new-facility lease for 6 months while adding a third shift, lean debottlenecking, or vetted overflow outsourcing at Plant 1.',
          estimatedUpfrontExposure: 'INR 4,00,000–6,00,000',
          timeToValue: '2–3 months for partial capacity',
          pros: [
            'Eliminates immediate debt and idle-lease downside risk.',
            'Buys time to convert non-binding demand into signed multi-year contracts.',
          ],
          cons: [
            'May cap total output if anchor orders surge rapidly.',
            'Higher Plant 1 overtime costs if sustained beyond 6 months.',
          ],
          fitForCurrentContext: 'moderate',
        },
      ],
      scenarioAssumptions: [
        'All projected financial outputs are heuristic estimates derived from stated INR 50,00,000 CapEx, INR 35,00,000 annual revenue, and INR 18,00,000 annual OpEx.',
        'Financing interest charges and corporate tax shields are excluded pending verified lender schedules.',
        'Payback horizons assume linear post-launch utilisation ramp.',
      ],
      informationRequiringVerification: [
        'Signed minimum-volume commitments from the two anchor industrial customers.',
        'Existing loan agreement CapEx/lease covenants (legal & lender review).',
        'Binding supplier machinery lead times and local industrial permit timelines.',
        'Plant 1 debottlenecking capacity ceiling and 90-day working-capital budget.',
      ],
      prioritisedActionPlan: [
        {
          priority: 'P0',
          action: 'Review existing debt covenants with finance/legal counsel and confirm lender consent parameters.',
          owner: 'Finance Lead & Legal Counsel',
          timeframe: 'Weeks 1–2',
        },
        {
          priority: 'P0',
          action: 'Negotiate binding minimum-volume agreements covering >= 50% of projected output with anchor accounts.',
          owner: 'Commercial Director',
          timeframe: 'Weeks 1–4',
        },
        {
          priority: 'P1',
          action: 'Run a rapid Plant 1 debottlenecking & shift-capacity audit alongside Phase 1 modular vendor quotes.',
          owner: 'Operations Manager',
          timeframe: 'Weeks 2–4',
        },
        {
          priority: 'P1',
          action: 'Initiate local compliance clearance check and structured technical hiring/training pipeline.',
          owner: 'HR & Compliance Lead',
          timeframe: 'Weeks 3–6',
        },
        {
          priority: 'P2',
          action: 'Convene executive gate review to approve Phase 1 release once all P0 conditions pass.',
          owner: 'Executive Committee',
          timeframe: 'Week 6',
        },
      ],
    },
  },
  {
    id: 'enterprise-ai-automation',
    shortTitle: 'Enterprise AI Automation',
    category: 'Digital Transformation',
    input: {
      sampleCaseId: 'enterprise-ai-automation',
      title: '40% Operational Task Automation Program',
      businessContext:
        'A mid-to-large IT services provider delivering managed infrastructure, L1/L2 support, and back-office operations for enterprise clients wants to automate 40% of repetitive operational tickets and workflows using AI orchestration and RPA.',
      industry: 'IT Services & Managed Operations',
      organizationSize: 'Enterprise Services Firm (650 employees)',
      proposedAction:
        'Invest INR 25,00,000 over four months to deploy AI-driven workflow automation across 40% of repetitive operational tasks.',
      primaryObjective:
        'Realise INR 18,00,000 in annual operational cost savings while improving ticket turnaround time and maintaining strict client SLAs.',
      availableBudget: 'INR 25,00,000',
      implementationTimeline: '4 months',
      knownConstraints:
        'Employee retraining requirements across delivery teams; strict customer data confidentiality clauses; complex legacy ticketing and ERP systems; contractual service-level agreements (SLAs) with financial penalties for downtime.',
      keyAssumptions:
        'Estimated annual cost savings of INR 18,00,000; AI automation tooling integrates cleanly with legacy systems within 4 months; 40% of tasks are sufficiently standardised for safe automation; affected staff can be redeployed into higher-value engineering queues.',
      stakeholdersAffected: 'Employees, Customers, Management, Technology teams',
      riskTolerance: 'medium',
      supportingEvidence:
        'Service desk logs show ~42% of monthly tickets fall into 14 recurring categories (password resets, environment provisioning, log triage, invoice reconciliation). Three enterprise client contracts restrict third-party cloud processing of production logs without explicit data-processing addenda.',
      supportingEvidenceFileName: '',
      budgetAmountInr: 2500000,
      expectedAnnualBenefitInr: 1800000,
      expectedAnnualOperatingCostInr: 450000,
      timelineMonths: 4,
    },
    offlineAgents: {
      financial: {
        agentRole: 'financial',
        agentName: 'Financial Intelligence Agent',
        feasibilityScore: 71,
        summary:
          'Financial economics are attractive on paper: INR 25,00,000 investment targeting INR 18,00,000 annual gross savings yields a strong payback (~18–22 months) even after accounting for ongoing AI licensing, inference, and maintenance costs. Primary financial risks stem from legacy integration overruns and SLA penalty clauses.',
        keyFindings: [
          'Gross savings-to-investment ratio (INR 18,00,000 / INR 25,00,000 = 72% annual gross return) provides healthy financial headroom.',
          'Ongoing subscription, model-hosting, monitoring, and retraining costs (estimated INR 4,00,000–5,00,000/yr) are not explicitly itemised in the baseline proposal.',
          'A single major client SLA breach during rollout could erase 3–6 months of projected savings.',
        ],
        evidenceReferences: [
          'Budget: INR 25,00,000 with estimated annual cost savings of INR 18,00,000.',
          'Known constraints cite contractual SLAs and legacy system integration.',
        ],
        identifiedAssumptions: [
          'Assumes INR 18,00,000 savings are realised as cashable cost reduction or billable redeployment rather than idle bench time.',
          'Assumes software licensing and retraining costs fit inside the INR 25,00,000 envelope.',
        ],
        missingInformation: [
          'Recurring annual AI platform, cloud compute, and maintenance run-rate cost.',
          'Financial penalty tiers in client SLA contracts.',
          'Retraining budget allocation and expected redeployment utilisation rate.',
        ],
        riskItems: [
          {
            title: 'Unbudgeted Run-Rate & Integration Overrun',
            description:
              'Custom middleware for legacy ERP/ticketing systems frequently drives 20–35% implementation cost overruns.',
            severity: 'medium',
            likelihood: 'high',
          },
          {
            title: 'SLA Penalty Exposure',
            description:
              'Misrouted automated actions in production client environments could trigger service-credit penalties.',
            severity: 'high',
            likelihood: 'medium',
          },
        ],
        recommendedMitigations: [
          'Ring-fence 20% of budget for legacy connectors, monitoring, and employee upskilling.',
          'Track realised savings via verified billable redeployment rather than theoretical hours saved.',
        ],
        recommendation: 'proceed_with_conditions',
      },
      operational: {
        agentRole: 'operational',
        agentName: 'Operational Intelligence Agent',
        feasibilityScore: 55,
        summary:
          'Automating 40% of repetitive tasks across legacy systems in just 4 months creates high integration and reliability risk. A staged pilot starting with 3–4 low-risk internal/non-production workflows is markedly safer than a big-bang rollout.',
        keyFindings: [
          'Legacy systems often lack stable APIs, forcing brittle UI scripting that breaks during routine patches.',
          'Four months is compressed for discovery, connector engineering, shadow-mode validation, security review, and production cutover across 14 ticket categories.',
          'Human-in-the-loop fallback queues and rollback switches are mandatory to protect SLAs.',
        ],
        evidenceReferences: [
          'Known constraints note existing legacy systems and strict SLAs.',
          'Supporting evidence shows 42% of tickets span 14 recurring categories.',
        ],
        identifiedAssumptions: [
          'Assumes legacy system documentation and test sandboxes exist for all 14 workflow types.',
          'Assumes technology teams have spare sprint capacity without slowing client deliverables.',
        ],
        missingInformation: [
          'API availability and sandbox parity across each legacy system.',
          'Current exception rate within the 14 recurring ticket categories.',
          'Dedicated site-reliability ownership for maintaining automation scripts post-launch.',
        ],
        riskItems: [
          {
            title: 'Legacy Connector Fragility',
            description:
              'Unstable legacy integrations can cause silent workflow failures and backlog spikes.',
            severity: 'high',
            likelihood: 'high',
          },
          {
            title: 'Compressed Shadow-Testing Window',
            description:
              'Skipping parallel shadow runs to meet a 4-month deadline elevates production incident rates.',
            severity: 'high',
            likelihood: 'medium',
          },
        ],
        recommendedMitigations: [
          'Start with a 60-day controlled pilot on the top 4 API-ready workflows in shadow mode first.',
          'Enforce automated confidence thresholds with instant human escalation and kill-switch controls.',
        ],
        recommendation: 'proceed_with_conditions',
      },
      governance: {
        agentRole: 'governance',
        agentName: 'Governance & Compliance Agent',
        feasibilityScore: 46,
        summary:
          'Client data confidentiality restrictions present an immediate gating blocker for third-party AI processing. Deploying external automation over production client logs without signed data-processing addenda and security architecture review poses severe contractual risk.',
        keyFindings: [
          'Supporting evidence explicitly notes three enterprise clients restrict third-party cloud processing of production logs without addenda.',
          'Automated actions touching access control (e.g., password resets, environment provisioning) require immutable audit trails and least-privilege credentials.',
          'Data residency, confidentiality obligations, and AI usage disclosures require formal review by legal and information security teams.',
        ],
        evidenceReferences: [
          'Supporting evidence: three enterprise client contracts restrict third-party cloud processing of production logs without addenda.',
          'Known constraints: customer data confidentiality and service-level agreements.',
        ],
        identifiedAssumptions: [
          'Assumes selected AI architecture supports private/zero-retention inference or on-premise execution.',
          'Assumes clients will approve AI-assisted processing addenda within the 4-month schedule.',
        ],
        missingInformation: [
          'Contract-by-contract inventory of data-processing and sub-processor clauses (requires legal verification).',
          'Whether private/self-hosted or zero-data-retention model endpoints are budgeted.',
          'Audit logging and incident-liability allocation for automated errors.',
        ],
        riskItems: [
          {
            title: 'Contractual Confidentiality Breach',
            description:
              'Transmitting restricted production logs to external AI endpoints without client sign-off risks immediate contract termination.',
            severity: 'critical',
            likelihood: 'high',
          },
          {
            title: 'Privileged Automation Misuse',
            description:
              'Over-permissioned automation service accounts expand the security blast radius.',
            severity: 'high',
            likelihood: 'medium',
          },
        ],
        recommendedMitigations: [
          'Exclude restricted client accounts from Phase 1 until written client addenda and security sign-off are secured.',
          'Mandate PII/secret redaction pipelines, zero-data-retention deployment, and immutable action audit logs.',
        ],
        recommendation: 'defer',
      },
      human: {
        agentRole: 'human',
        agentName: 'Human & Societal Impact Agent',
        feasibilityScore: 52,
        summary:
          'Automating 40% of repetitive tasks directly affects L1/L2 operations staff. Without a visible reskilling commitment, clear career pathways, and early team co-design, the initiative risks fear of layoffs, attrition of top performers, and quiet resistance.',
        keyFindings: [
          'Announcing a 40% task-automation target without a concrete redeployment guarantee typically triggers anxiety and voluntary exits among experienced analysts.',
          'Retraining L1/L2 support staff into automation supervision, L3 engineering, or QA requires structured time off active queues—usually 6–12 weeks.',
          'Involving front-line operators in mapping edge cases improves both automation accuracy and employee trust.',
        ],
        evidenceReferences: [
          'Known constraints explicitly highlight employee retraining requirements.',
          'Stakeholders include employees, customers, management, and technology teams.',
        ],
        identifiedAssumptions: [
          'Assumes displaced capacity can be absorbed into higher-tier client projects within 4 months.',
          'Assumes employees have baseline readiness for rapid upskilling.',
        ],
        missingInformation: [
          'Number of employees whose primary workload overlaps the 14 target ticket categories.',
          'Formal no-forced-layoff or transition-support policy and allocated training hours.',
        ],
        riskItems: [
          {
            title: 'Morale Erosion & Regrettable Attrition',
            description:
              'Perceived job insecurity may drive skilled analysts to leave before automation stabilises, degrading client service.',
            severity: 'high',
            likelihood: 'high',
          },
          {
            title: 'Deskilling of Escalation Pipeline',
            description:
              'Removing all entry-level operational tasks without redesigned mentorship can weaken the future L2/L3 talent bench.',
            severity: 'medium',
            likelihood: 'medium',
          },
        ],
        recommendedMitigations: [
          'Publish an explicit Workforce Transition Charter pairing automation milestones with paid reskilling tracks.',
          'Appoint front-line operations leads as co-designers and human-in-the-loop reviewers.',
        ],
        recommendation: 'proceed_with_conditions',
      },
    },
    offlineAdversarial: {
      overallTensionSummary:
        'A sharp conflict exists between the attractive 4-month ROI timeline and critical Governance and Human Impact prerequisites. Governance recommends deferring broad rollout until client data-processing addenda are executed, while Financial and Operational views can only align under a controlled pilot.',
      consensusReached: false,
      conflicts: [
        {
          id: 'conf-ai-1',
          agentsInvolved: ['Financial Intelligence Agent', 'Governance & Compliance Agent'],
          conflictDescription:
            'Achieving INR 18,00,000 savings in 4 months assumes immediate coverage across major client queues, directly colliding with contractual restrictions prohibiting third-party cloud processing of production logs for three enterprise clients.',
          supportingAgentFindings: [
            'Financial upside depends on automating 40% of repetitive volume quickly.',
            'Governance flags critical breach risk on three restricted enterprise contracts.',
          ],
          severity: 'critical',
          proposedResolution:
            'Scope Phase 1 strictly to internal workflows and unrestricted clients using zero-retention endpoints while legal executes client addenda in parallel.',
        },
        {
          id: 'conf-ai-2',
          agentsInvolved: ['Financial Intelligence Agent', 'Human & Societal Impact Agent'],
          conflictDescription:
            'Realising full annual cost savings immediately conflicts with funding paid reskilling time and protecting employees from abrupt workforce disruption.',
          supportingAgentFindings: [
            'Financial model relies on converting freed hours into net cost savings.',
            'Human Impact requires protected training hours and transparent redeployment pathways to prevent attrition.',
          ],
          severity: 'high',
          proposedResolution:
            'Model year-one savings conservatively (50–60% realisation) while reinvesting part of early gains into certified reskilling and L2/L3 redeployment.',
        },
        {
          id: 'conf-ai-3',
          agentsInvolved: ['Operational Intelligence Agent', 'Financial Intelligence Agent'],
          conflictDescription:
            'Legacy system middleware engineering and shadow-mode testing will likely extend beyond 4 months and consume unbudgeted recurring maintenance spend.',
          supportingAgentFindings: [
            'Operational review highlights brittle legacy interfaces and required shadow testing.',
            'Financial review notes recurring AI run-rate costs are unitemised.',
          ],
          severity: 'medium',
          proposedResolution:
            'Re-plan as a 6-month phased rollout: 2-month pilot (4 API-ready workflows) followed by gated scaling.',
        },
      ],
      unsupportedAssumptions: [
        'Assumes all 14 recurring ticket categories can be automated without client contractual amendments.',
        'Assumes freed employee hours convert automatically into INR 18,00,000 net cost savings without bench or retraining lag.',
      ],
      overlookedRisks: [
        'Automation failure modes could cascade across multiple clients simultaneously if shared scripts malfunction.',
        'Clients may demand fee reductions once informed that services are heavily automated.',
      ],
      ignoredDependencies: [
        'Information security architecture approval and client data-processing addenda block production deployment.',
        'Employee retraining schedules depend on active client staffing backfills.',
      ],
      informationRequiringVerification: [
        'Complete legal audit of client data-processing and AI disclosure clauses.',
        'Total cost of ownership including recurring AI hosting, redaction tooling, and SRE upkeep.',
        'Workforce skills assessment and L2/L3 project demand to absorb redeployed staff.',
      ],
    },
    offlineSynthesis: {
      recommendedDecision: 'proceed_with_conditions',
      recommendedAlternative: 'phased',
      executiveSummary:
        'Do not pursue a 4-month full-scale rollout across 40% of tasks. Approve a controlled 60-day pilot targeting 4 high-frequency, API-ready workflows on unrestricted or internal queues, backed by a zero-retention security architecture, legal client-contract clearance, and a formal Employee Reskilling Charter.',
      overallFeasibility: 59,
      dfiBaseInputs: {
        financialStress: 44,
        operationalRisk: 64,
        conflictRisk: 68,
        evidenceGap: 56,
        stakeholderRisk: 62,
      },
      keyReasons: [
        'Three enterprise clients legally restrict third-party cloud processing of production logs, making immediate full rollout non-compliant.',
        'Controlled piloting proves legacy connector stability in shadow mode before risking SLA penalties.',
        'Strong baseline ROI supports funding both security hardening and employee reskilling without breaking the business case.',
      ],
      majorUnresolvedRisks: [
        'Client data-processing addenda and AI disclosure approvals remain unexecuted.',
        'Ongoing AI run-rate, monitoring, and legacy maintenance costs are not yet finalised.',
        'Employee attrition risk remains high until retraining and redeployment commitments are communicated.',
      ],
      conditionsRequired: [
        'Complete legal review of client contracts and exclude restricted accounts until written addenda are signed.',
        'Deploy privacy-preserving architecture (PII redaction, zero-data-retention, least-privilege IAM, full audit logs).',
        'Run a 60-day shadow-mode pilot on 4 workflows with human-in-the-loop fallback before production cutover.',
        'Publish an Employee Reskilling & Redeployment Charter ahead of team-wide announcement.',
      ],
      scenarios: [
        {
          id: 'optimistic',
          label: 'Optimistic Scenario',
          explicitAssumptions: [
            'Pilot achieves >92% straight-through accuracy on 4 core workflows within 60 days.',
            'Restricted clients sign zero-retention data addenda smoothly.',
            '70% of freed analyst capacity transitions smoothly into billable L2/L3 work.',
          ],
          estimatedCostImpact: 'INR 23,50,000 build + INR 4,00,000/yr run-rate; ~INR 16,50,000 net annual gain.',
          expectedOperationalOutcome:
            'Ticket resolution speed improves 45% with zero SLA breaches and high team adoption.',
          majorRisks: ['Model drift or upstream legacy API updates still require continuous SRE oversight.'],
          stakeholderImpact:
            'Employees gain valued AI-ops skills; clients experience faster resolution times.',
          recommendedAction:
            'Scale systematically from 4 pilot workflows to all 14 categories over quarters 2–3.',
        },
        {
          id: 'baseline',
          label: 'Baseline Scenario',
          explicitAssumptions: [
            'Rollout extends from 4 to 6 months due to legacy connectors and legal sign-offs.',
            'Automation covers ~28–35% of volume in Year 1 with human review on edge cases.',
            'Recurring tooling and retraining trim Year 1 net savings to ~INR 11,00,000–13,50,000.',
          ],
          estimatedCostImpact: 'INR 25,00,000–28,00,000 build; solid 22–26 month payback.',
          expectedOperationalOutcome:
            'Reliable hybrid human+AI operations across unrestricted queues with protected SLAs.',
          majorRisks: [
            'Partial client opt-outs limit near-term automation footprint.',
            'Legacy UI scripts require periodic maintenance sprints.',
          ],
          stakeholderImpact:
            'Balanced workforce transition when co-design and retraining budgets are honoured.',
          recommendedAction:
            'Execute Controlled Pilot & Phased Scaling under strict governance gates.',
        },
        {
          id: 'adverse',
          label: 'Adverse Scenario',
          explicitAssumptions: [
            'Rushed deployment causes legacy integration outage and triggers client SLA credits.',
            'Key enterprise clients reject external AI processing, capping addressable volume at 15%.',
            'Unaddressed layoff fears spark 18% L1/L2 analyst attrition.',
          ],
          estimatedCostImpact: 'INR 31,00,000+ spend plus SLA penalties; negative net return over 24 months.',
          expectedOperationalOutcome:
            'Service-desk backlogs worsen as brittle scripts fail alongside understaffed escalation teams.',
          majorRisks: [
            'Contractual confidentiality dispute and reputational damage with enterprise accounts.',
          ],
          stakeholderImpact:
            'Severe erosion of employee trust and customer confidence.',
          recommendedAction:
            'Halt broad rollout; restrict automation to internal back-office workflows until governance matures.',
        },
      ],
      alternatives: [
        {
          id: 'immediate',
          label: 'Implement Immediately (Full 40% in 4 Months)',
          description:
            'Automate all 14 ticket categories across client accounts simultaneously within 4 months.',
          estimatedUpfrontExposure: 'INR 25,00,000 + high SLA/contract risk',
          timeToValue: '4 months (high failure risk)',
          pros: ['Fastest theoretical realisation of full INR 18,00,000 annual savings.'],
          cons: [
            'Unacceptable confidentiality breach risk on restricted contracts.',
            'Insufficient time for shadow validation and staff reskilling.',
          ],
          fitForCurrentContext: 'weak',
        },
        {
          id: 'phased',
          label: 'Controlled Pilot then Phased Expansion',
          description:
            'Run a 60-day shadow-mode pilot on 4 internal/unrestricted workflows, secure client addenda, train staff, then expand in two waves.',
          estimatedUpfrontExposure: 'INR 12,00,000–14,50,000 Pilot',
          timeToValue: '6–7 months for full scale',
          pros: [
            'Eliminates contractual non-compliance and protects client SLAs.',
            'Builds employee trust via co-design and structured upskilling.',
          ],
          cons: ['Defers full run-rate savings by ~2–3 months.'],
          fitForCurrentContext: 'strong',
        },
        {
          id: 'defer',
          label: 'Defer AI Automation / Standardise Legacy First',
          description:
            'Pause AI tooling for 6 months while modernising legacy APIs and documenting standard operating procedures.',
          estimatedUpfrontExposure: 'INR 3,00,000–5,00,000',
          timeToValue: '9+ months',
          pros: ['Lowest immediate risk to SLAs and employee morale.'],
          cons: ['Forgoes near-term productivity gains and competitive delivery efficiency.'],
          fitForCurrentContext: 'moderate',
        },
      ],
      scenarioAssumptions: [
        'Heuristic projections assume INR 4,50,000/yr recurring AI licensing and maintenance costs in addition to INR 25,00,000 build budget.',
        'Savings depend on redeploying freed staff capacity or reducing overtime/contractor spend.',
      ],
      informationRequiringVerification: [
        'Client contract audit for sub-processor and AI usage restrictions (legal counsel).',
        'Verified legacy API inventory and sandbox readiness.',
        'Exact recurring platform, inference, and security-monitoring costs.',
        'Affected employee headcount and L2/L3 reskilling capacity.',
      ],
      prioritisedActionPlan: [
        {
          priority: 'P0',
          action: 'Audit enterprise client contracts for data-processing/AI clauses and isolate restricted queues.',
          owner: 'Legal & InfoSec Lead',
          timeframe: 'Weeks 1–2',
        },
        {
          priority: 'P0',
          action: 'Publish Employee Reskilling & Redeployment Charter with protected training hours.',
          owner: 'HR Director & Delivery VP',
          timeframe: 'Weeks 1–3',
        },
        {
          priority: 'P1',
          action: 'Select 4 API-ready unrestricted workflows and launch 60-day shadow-mode pilot with kill-switches.',
          owner: 'Automation Engineering Lead',
          timeframe: 'Weeks 3–10',
        },
        {
          priority: 'P2',
          action: 'Evaluate pilot accuracy, SLA metrics, and signed client addenda before releasing Wave 2 budget.',
          owner: 'Executive Steering Group',
          timeframe: 'Week 11',
        },
      ],
    },
  },
  {
    id: 'rural-healthcare-expansion',
    shortTitle: 'Rural Healthcare Expansion',
    category: 'Healthcare Access',
    input: {
      sampleCaseId: 'rural-healthcare-expansion',
      title: 'Ten-Location Rural AI-Assisted Telemedicine Network',
      businessContext:
        'A regional healthcare organisation plans to launch AI-assisted telemedicine kiosks and nurse-supported triage facilities across ten underserved rural locations. The AI component is scoped strictly to administrative intake, vernacular translation support, and workflow routing—never autonomous clinical diagnosis—with licensed remote physicians conducting consultations.',
      industry: 'Healthcare & Telemedicine',
      organizationSize: 'Regional Healthcare Network (320 staff)',
      proposedAction:
        'Deploy INR 40,00,000 over eight months to establish ten rural telemedicine hubs equipped with connectivity, local health-worker stations, and non-diagnostic AI administrative/translation workflows.',
      primaryObjective:
        'Expand timely primary-care access to underserved rural communities while maintaining clinical safety, patient privacy, and sustainable unit operations.',
      availableBudget: 'INR 40,00,000',
      implementationTimeline: '8 months',
      knownConstraints:
        'Unreliable rural internet connectivity and power; limited availability of licensed medical professionals; strict patient privacy and consent obligations; physical and digital accessibility barriers; local language and literacy diversity.',
      keyAssumptions:
        'Average setup cost of INR 4,00,000 per centre; licensed physicians can staff remote consultation rosters consistently; community health workers can be recruited and trained locally; sustainable consultation volume or public/NGO grant co-funding supports ongoing clinic operating expenses.',
      stakeholdersAffected: 'Patients, Healthcare workers, Local communities, Administrators',
      riskTolerance: 'low',
      supportingEvidence:
        'Preliminary district survey indicates average travel time to the nearest clinic exceeds 65 minutes across the 10 target villages. Four of the ten villages experience intermittent 4G coverage and daily 2–4 hour power outages. Two local dialects are spoken by >70% of elderly patients.',
      supportingEvidenceFileName: '',
      budgetAmountInr: 4000000,
      expectedAnnualBenefitInr: 2200000,
      expectedAnnualOperatingCostInr: 1450000,
      timelineMonths: 8,
    },
    offlineAgents: {
      financial: {
        agentRole: 'financial',
        agentName: 'Financial Intelligence Agent',
        feasibilityScore: 50,
        summary:
          'Allocating INR 40,00,000 across ten sites (~INR 4,00,000/site) tightly covers basic hardware and clinic fit-out, leaving minimal margin for power backup, redundant connectivity, or post-launch operating subsidies. Ongoing clinic OpEx funding beyond month 8 is the largest financial gap.',
        keyFindings: [
          'INR 4,00,000 per site is tight once solar/inverter backup, dual-SIM/satellite fallback connectivity, diagnostic peripherals, and vernacular software configuration are included.',
          'Operating costs (local health workers, remote doctor roster stipends, connectivity, consumables) require explicit multi-year funding—patient fees alone rarely sustain early rural clinics.',
          'Launching 3 hub sites first lowers capital exposure to ~INR 14,00,000–16,00,000 while validating real per-visit unit economics.',
        ],
        evidenceReferences: [
          'Available budget: INR 40,00,000 across 10 rural locations over 8 months.',
          'Supporting evidence: 4 of 10 villages face intermittent 4G and 2–4 hour daily power outages.',
        ],
        identifiedAssumptions: [
          'Assumes INR 4,00,000/site covers both hardware and resilience infrastructure.',
          'Assumes post-launch operational sustainability via consultation fees, insurance reimbursement, or grants.',
        ],
        missingInformation: [
          'Confirmed 24-month operating budget and revenue/grant funding mix.',
          'Remote physician compensation structure (per-consult vs salaried roster).',
          'Hardware maintenance and rural field-support travel costs.',
        ],
        riskItems: [
          {
            title: 'Post-Launch OpEx Shortfall',
            description:
              'Centres may open on budget but close within 12 months if recurring staffing and power/connectivity costs lack secured funding.',
            severity: 'high',
            likelihood: 'high',
          },
          {
            title: 'Resilience Infrastructure Cost Overrun',
            description:
              'Backup power and reliable rural broadband across 10 sites could exceed budget by 20–30%.',
            severity: 'medium',
            likelihood: 'high',
          },
        ],
        recommendedMitigations: [
          'Deploy a 3-site flagship phase first to benchmark true build and monthly operating costs before expanding to all 10 villages.',
          'Lock at least 18 months of operating-expense runway or public/CSR co-funding before commissioning sites 4–10.',
        ],
        recommendation: 'proceed_with_conditions',
      },
      operational: {
        agentRole: 'operational',
        agentName: 'Operational Intelligence Agent',
        feasibilityScore: 44,
        summary:
          'Simultaneously standing up 10 rural telemedicine sites in 8 months under intermittent 4G, daily power outages, and doctor-roster scarcity poses severe continuity risk. Offline-first intake workflows and phased deployment are essential.',
        keyFindings: [
          'Four target locations experience daily 2–4 hour power cuts and unreliable 4G, meaning real-time video consultations will fail without battery/solar backup and store-and-forward fallback modes.',
          'Recruiting and scheduling licensed physicians across 10 synchronous queues creates consultation wait-time bottlenecks during peak hours.',
          'Field IT support across 10 dispersed rural villages requires local spares and remote diagnostics to prevent multi-week kiosk downtime.',
        ],
        evidenceReferences: [
          'Supporting evidence: 4 of 10 villages experience intermittent 4G and daily 2–4 hour power outages.',
          'Known constraints: internet reliability, medical professional availability, local language support.',
        ],
        identifiedAssumptions: [
          'Assumes store-and-forward asynchronous escalation is acceptable when live video drops.',
          'Assumes remote doctor rosters can maintain predictable wait times.',
        ],
        missingInformation: [
          'Telecom signal survey and power-backup specifications for all 10 villages.',
          'Confirmed licensed physician roster hours and emergency referral transport protocol.',
          'Local pharmacy/lab linkage for prescribed follow-ups.',
        ],
        riskItems: [
          {
            title: 'Connectivity & Power Outage Disruption',
            description:
              'Dropped consultations undermine clinical continuity and cause patients to abandon the service.',
            severity: 'high',
            likelihood: 'high',
          },
          {
            title: 'Physician Roster Bottleneck',
            description:
              'Insufficient licensed physician coverage creates long patient queues across 10 concurrent sites.',
            severity: 'high',
            likelihood: 'medium',
          },
        ],
        recommendedMitigations: [
          'Engineer solar/battery backup and store-and-forward offline intake queues at every site.',
          'Launch 3 sites in Phase 1 (months 1–4) with centralised doctor-roster load balancing before adding sites 4–10.',
        ],
        recommendation: 'defer',
      },
      governance: {
        agentRole: 'governance',
        agentName: 'Governance & Compliance Agent',
        feasibilityScore: 47,
        summary:
          'Healthcare telemedicine involving AI-assisted intake and vulnerable rural populations carries high clinical-governance, informed-consent, and patient-privacy responsibilities. All statutory telemedicine and health-data obligations require formal review by qualified healthcare legal and clinical-governance counsel.',
        keyFindings: [
          'Strict operational guardrails must keep AI tools confined exclusively to administrative intake and translation—never diagnostic advice or prescription generation—with explicit clinician review of all translated transcripts.',
          'Patient privacy in small rural communities requires physical acoustic privacy inside kiosks, encrypted health records, and accessible vernacular informed consent.',
          'Clear escalation protocols for emergency symptoms (direct transfer to nearest hospital) and malpractice/liability coverage must be formally approved by clinical leadership and legal counsel.',
        ],
        evidenceReferences: [
          'Known constraints: patient privacy, accessibility, local language support.',
          'Proposed action specifies non-diagnostic AI administrative/translation workflows with licensed physicians.',
        ],
        identifiedAssumptions: [
          'Assumes AI translation accuracy in local dialects will be verified by bilingual nurses before physician review.',
          'Assumes local telemedicine practice guidelines permit nurse-facilitated remote consultations (requires professional verification).',
        ],
        missingInformation: [
          'Formal clinical-governance and legal review of regional telemedicine regulations and health-data protection rules (requires qualified healthcare counsel).',
          'Validation testing of AI vernacular translation accuracy for local medical terminology.',
          'Written emergency-triage and physical referral agreements with district hospitals.',
        ],
        riskItems: [
          {
            title: 'Vernacular Translation Clinical Error',
            description:
              'Mistranslated patient symptoms in local dialects could mislead remote clinicians if unverified by a bilingual health worker.',
            severity: 'critical',
            likelihood: 'medium',
          },
          {
            title: 'Patient Confidentiality Exposure',
            description:
              'Shared kiosks without acoustic privacy or secure login hygiene could expose sensitive health records in tight-knit villages.',
            severity: 'high',
            likelihood: 'medium',
          },
        ],
        recommendedMitigations: [
          'Mandate human bilingual health-worker verification of all AI intake summaries and prohibit any diagnostic AI prompts.',
          'Engage qualified healthcare legal counsel to verify consent forms, data storage, and telemedicine governance before launch.',
          'Design acoustic privacy partitions and role-based encrypted access for all kiosks.',
        ],
        recommendation: 'proceed_with_conditions',
      },
      human: {
        agentRole: 'human',
        agentName: 'Human & Societal Impact Agent',
        feasibilityScore: 68,
        summary:
          'High positive societal potential: cutting 65+ minute clinic travel times can meaningfully improve preventive and primary care access. However, community trust depends heavily on human warmth, elder accessibility, local dialect respect, and avoiding "tech-only" alienation.',
        keyFindings: [
          'Over 70% of elderly patients speak two local dialects; voice-first vernacular facilitation by trusted local community health workers is critical for equitable access.',
          'Physical accessibility (ramps, seating, visual/audio aids) and gender-sensitive privacy matter deeply for rural women and older adults.',
          'Over-promising what kiosks can treat—or closing sites after 6 months due to funding gaps—would severely damage community trust.',
        ],
        evidenceReferences: [
          'Supporting evidence: average travel time exceeds 65 minutes; >70% of elderly patients speak two local dialects.',
          'Stakeholders: patients, healthcare workers, local communities, administrators.',
        ],
        identifiedAssumptions: [
          'Assumes local community leaders and health workers endorse the telemedicine model.',
          'Assumes referral pathways exist so patients diagnosed remotely can actually access medicines and hospital care.',
        ],
        missingInformation: [
          'Community consultation findings from village health committees.',
          'Accessibility design checklist (elderly, mobility-impaired, low-literacy patients).',
          'Medication fulfilment access near each target village.',
        ],
        riskItems: [
          {
            title: 'Digital & Literacy Exclusion',
            description:
              'Text-heavy or English-centric interfaces would exclude elderly and low-literacy residents.',
            severity: 'high',
            likelihood: 'medium',
          },
          {
            title: 'Trust Loss from Intermittent Service',
            description:
              'Frequent outages or unavailable doctors erode community confidence rapidly.',
            severity: 'medium',
            likelihood: 'high',
          },
        ],
        recommendedMitigations: [
          'Staff every centre with a trained local bilingual health worker rather than an unattended kiosk.',
          'Co-design site placement and hours with village leaders and local health workers.',
          'Verify pharmacy/essential-medicine availability alongside every launched site.',
        ],
        recommendation: 'proceed_with_conditions',
      },
    },
    offlineAdversarial: {
      overallTensionSummary:
        'Strong humanitarian value is counterbalanced by high operational fragility and strict low risk tolerance. Agents disagree on pace: Operational Intelligence recommends deferring a 10-site rollout due to power/network gaps and clinician capacity, while Human Impact highlights urgent access benefits if executed via a trusted, nurse-facilitated phased rollout.',
      consensusReached: false,
      conflicts: [
        {
          id: 'conf-hc-1',
          agentsInvolved: ['Human & Societal Impact Agent', 'Operational Intelligence Agent'],
          conflictDescription:
            'Reaching all 10 underserved villages quickly maximises equitable coverage, but launching in villages with daily 2–4 hour outages and weak 4G without resilience engineering will cause failed visits that destroy community trust.',
          supportingAgentFindings: [
            'Human Impact notes 65+ minute clinic travel times create urgent community need.',
            'Operational analysis identifies 4 villages with severe power and connectivity gaps that threaten continuity.',
          ],
          severity: 'high',
          proposedResolution:
            'Sequence rollout in phases: launch 3 sites first (including 1 low-connectivity village to validate solar + store-and-forward workflows) before scaling to all 10.',
        },
        {
          id: 'conf-hc-2',
          agentsInvolved: ['Financial Intelligence Agent', 'Governance & Compliance Agent'],
          conflictDescription:
            'Tight INR 4,00,000/site capital allocation leaves little budget for acoustic privacy fit-outs, bilingual verification staffing, and formal vernacular translation validation.',
          supportingAgentFindings: [
            'Financial model shows INR 40,00,000 stretched thinly across 10 sites with unconfirmed post-launch OpEx.',
            'Governance requires privacy-safe booths, encrypted systems, and bilingual clinical safety verification.',
          ],
          severity: 'high',
          proposedResolution:
            'Concentrate Phase 1 capital on 3–4 fully compliant, resilient centres rather than 10 under-resourced kiosks.',
        },
      ],
      unsupportedAssumptions: [
        'Assumes INR 4,00,000 per centre covers solar backup, dual-path connectivity, privacy fit-out, and training.',
        'Assumes AI translation handles two local dialects reliably for health intake without prior clinical-linguistic testing.',
        'Assumes recurring post-launch OpEx is self-sustaining without confirmed grant or public-payer commitments.',
      ],
      overlookedRisks: [
        'Unlinked pharmacy access: remote consultations lose clinical value if prescribed essential medicines are unavailable locally.',
        'Emergency triage liability if critically ill patients visit a telemedicine kiosk expecting urgent in-person care.',
      ],
      ignoredDependencies: [
        'District hospital emergency referral agreements and local pharmacy partnerships.',
        'Licensed clinician roster coverage synced with village clinic hours.',
      ],
      informationRequiringVerification: [
        'Formal healthcare legal & clinical-governance review of telemedicine and patient-privacy obligations.',
        'Site-level telecom and power-outage audit for all 10 villages.',
        '18–24 month operating-expense funding plan and physician roster commitments.',
        'Bilingual clinical validation of vernacular translation accuracy.',
      ],
    },
    offlineSynthesis: {
      recommendedDecision: 'proceed_with_conditions',
      recommendedAlternative: 'phased',
      executiveSummary:
        'Given the organisation’s low risk tolerance and clinical-safety stakes, do not launch all 10 rural locations simultaneously in 8 months. Implement a phased 3-site flagship rollout first (combining 2 moderate-connectivity and 1 constrained-connectivity village), equipped with solar backup, nurse-verified vernacular intake, formal clinical-governance sign-off, and confirmed 18-month OpEx funding before scaling to locations 4–10.',
      overallFeasibility: 54,
      dfiBaseInputs: {
        financialStress: 58,
        operationalRisk: 72,
        conflictRisk: 54,
        evidenceGap: 66,
        stakeholderRisk: 52,
      },
      keyReasons: [
        'Low organisational risk tolerance and healthcare safety mandate validating bilingual intake and offline resilience at smaller scale first.',
        'Four of ten target sites have daily power outages and intermittent 4G requiring engineered solar and store-and-forward workflows.',
        'Concentrating initial budget on 3 flagship sites protects patient privacy, staffing quality, and post-launch operating continuity.',
      ],
      majorUnresolvedRisks: [
        'Recurring post-launch clinic operating funding beyond initial INR 40,00,000 capital is unconfirmed.',
        'Vernacular AI translation accuracy across local medical dialects has not been clinically verified.',
        'Formal legal/clinical-governance clearance and district emergency referral protocols are pending.',
      ],
      conditionsRequired: [
        'Obtain formal healthcare legal and clinical-governance sign-off on privacy, consent, and non-diagnostic AI boundaries.',
        'Confirm licensed physician roster hours and written emergency-referral protocols with district hospitals.',
        'Validate bilingual health-worker supervision and solar/offline-fallback hardware across a 3-site Phase 1.',
        'Secure at least 18 months of recurring OpEx funding before committing to sites 4–10.',
      ],
      scenarios: [
        {
          id: 'optimistic',
          label: 'Optimistic Scenario',
          explicitAssumptions: [
            '3-site Phase 1 achieves >95% uptime via solar backup and strong community adoption.',
            'Public health/CSR grant co-funds 60% of operating costs for sites 4–10.',
            'Bilingual nurses validate intake workflows with zero clinical-safety incidents.',
          ],
          estimatedCostImpact: 'INR 38,00,000–40,00,000 across phased 10-site rollout with sustainable co-funded OpEx.',
          expectedOperationalOutcome:
            'Reliable rural primary-care triage network slashing travel times from 65+ minutes to under 15 minutes.',
          majorRisks: ['Scaling physician roster hours cleanly as patient trust drives higher visit volume.'],
          stakeholderImpact:
            'High community trust, improved elderly/women care access, and meaningful local health-worker jobs.',
          recommendedAction: 'Advance from Phase 1 (3 sites) to Wave 2 (7 sites) after month-5 clinical audit.',
        },
        {
          id: 'baseline',
          label: 'Baseline Scenario',
          explicitAssumptions: [
            'Phase 1 launches 3 resilient centres in months 1–4; remaining 7 sites expand over months 6–11.',
            'Per-site resilience hardware raises unit cost ~15%, funded via modest grant or scope phasing.',
            'Store-and-forward triage handles ~25% of consultations during 4G drops.',
          ],
          estimatedCostImpact: 'INR 40,00,000–45,00,000 CapEx; requires ~INR 14,50,000/yr sustainable OpEx.',
          expectedOperationalOutcome:
            'Safe, consistent nurse-assisted telemedicine service with documented referral linkages.',
          majorRisks: [
            'Connectivity variability slows real-time video in 4 villages.',
            'Physician peak-hour wait times require disciplined appointment scheduling.',
          ],
          stakeholderImpact:
            'Positive health access gains with protected patient privacy and clear escalation paths.',
          recommendedAction: 'Proceed via Phased Rollout after satisfying governance and funding conditions.',
        },
        {
          id: 'adverse',
          label: 'Adverse Scenario',
          explicitAssumptions: [
            'All 10 sites launch simultaneously without adequate power backup or bilingual validation.',
            'Daily outages cause 40% failed sessions; recurring OpEx runs out at month 11.',
            'A vernacular translation error creates a clinical safety incident.',
          ],
          estimatedCostImpact: 'INR 48,00,000+ sunk cost with forced closure of underfunded centres.',
          expectedOperationalOutcome:
            'Severe service disruption, idle equipment, and breakdown of community and clinician trust.',
          majorRisks: [
            'Patient safety harm, regulatory inquiry, and lasting community distrust.',
          ],
          stakeholderImpact:
            'Vulnerable rural patients lose confidence in digital health initiatives; staff morale collapses.',
          recommendedAction: 'Defer expansion; restrict scope to 1–2 hospital-anchored hub clinics until resilient.',
        },
      ],
      alternatives: [
        {
          id: 'immediate',
          label: 'Implement Immediately (All 10 Locations in 8 Months)',
          description:
            'Deploy hardware and launch telemedicine centres across all 10 villages concurrently within 8 months.',
          estimatedUpfrontExposure: 'INR 40,00,000 full deployment',
          timeToValue: '8 months (high clinical & continuity risk)',
          pros: ['Broadest immediate geographic footprint across target villages.'],
          cons: [
            'Thin per-site budget compromises solar backup, privacy, and training.',
            'Incompatible with low organisational risk tolerance.',
          ],
          fitForCurrentContext: 'weak',
        },
        {
          id: 'phased',
          label: 'Phased Rollout (3 Flagship Hubs → 7 Expansion Sites)',
          description:
            'Build 3 fully resilient, nurse-staffed hubs first (including 1 low-connectivity test site), audit clinical safety and OpEx, then scale to 10.',
          estimatedUpfrontExposure: 'INR 15,00,000–18,00,000 Phase 1',
          timeToValue: '4 months to first patients; 10–12 months full network',
          pros: [
            'Validates power backup, bilingual safety, and physician rosters at controlled scale.',
            'Preserves capital to refine operations before committing to all 10 locations.',
          ],
          cons: ['Remaining 7 villages wait an additional 3–5 months for local hubs.'],
          fitForCurrentContext: 'strong',
        },
        {
          id: 'defer',
          label: 'Defer / Mobile Outreach Preparation',
          description:
            'Defer fixed centres for 6 months while conducting telecom surveys, community co-design, and securing multi-year OpEx grants.',
          estimatedUpfrontExposure: 'INR 3,50,000–5,00,000',
          timeToValue: '10–14 months',
          pros: ['Eliminates premature infrastructure risk while securing operating grants.'],
          cons: ['Delays relief for communities facing 65+ minute clinic travel times.'],
          fitForCurrentContext: 'moderate',
        },
      ],
      scenarioAssumptions: [
        'Decision Twin AI does not generate medical diagnoses or clinical advice; all telemedicine protocols require licensed clinician and healthcare-legal oversight.',
        'Estimated INR 22,00,000 annual benefit reflects combined service revenue and/or public/grant health-program value assumptions.',
      ],
      informationRequiringVerification: [
        'Qualified healthcare legal and clinical-governance sign-off on regional telemedicine and patient-privacy compliance.',
        'Village-by-village 4G signal and power-outage resilience survey.',
        'Multi-year OpEx funding commitment and licensed physician roster schedule.',
        'Bilingual validation testing of vernacular translation workflows.',
      ],
      prioritisedActionPlan: [
        {
          priority: 'P0',
          action: 'Complete healthcare legal & clinical-governance review covering privacy, consent, and strict non-diagnostic AI scope.',
          owner: 'Chief Medical Officer & Legal Counsel',
          timeframe: 'Weeks 1–3',
        },
        {
          priority: 'P0',
          action: 'Conduct power/4G resilience audit across all 10 villages and select 3 Phase 1 flagship sites.',
          owner: 'Clinical Operations & IT Lead',
          timeframe: 'Weeks 1–4',
        },
        {
          priority: 'P1',
          action: 'Confirm physician roster coverage, district hospital emergency referrals, and 18-month OpEx funding.',
          owner: 'Program Director & Finance',
          timeframe: 'Weeks 3–6',
        },
        {
          priority: 'P1',
          action: 'Recruit and train local bilingual health workers; validate vernacular intake workflows before go-live.',
          owner: 'Community Health Lead',
          timeframe: 'Weeks 5–12',
        },
        {
          priority: 'P2',
          action: 'Conduct 60-day clinical safety and uptime audit on Phase 1 before authorising sites 4–10.',
          owner: 'Clinical Governance Board',
          timeframe: 'Month 5',
        },
      ],
    },
  },
];

export function buildSimulationFromSample(
  sample: SampleCaseDefinition,
  customId?: string
): DecisionSimulation {
  const now = new Date().toISOString();
  const agents = (['financial', 'operational', 'governance', 'human'] as AgentRole[]).reduce(
    (acc, role) => {
      acc[role] = {
        role,
        displayName: AGENT_METADATA[role].name,
        status: 'completed',
        analysis: sample.offlineAgents[role],
        error: null,
        errorCode: null,
        durationMs: 0,
      };
      return acc;
    },
    {} as Record<AgentRole, AgentExecutionSlot>
  );

  return {
    id: customId ?? `DT-${sample.id.slice(0, 3).toUpperCase()}-DEMO-01`,
    createdAt: now,
    updatedAt: now,
    methodologyVersion: METHODOLOGY_VERSION,
    mode: 'offline_demo',
    modelUsed: 'Offline Demonstration Dataset (Pre-authored)',
    input: { ...sample.input },
    agents,
    adversarialStatus: 'completed',
    adversarialError: null,
    adversarialReview: sample.offlineAdversarial,
    synthesisStatus: 'completed',
    synthesisError: null,
    synthesis: sample.offlineSynthesis,
    scenarioControls: {
      budgetOverrunPct: 0,
      revenueShortfallPct: 0,
      implementationDelayMonths: 0,
      riskTolerance: sample.input.riskTolerance,
    },
    humanApproval: {
      status: 'pending',
      reviewerNotes: '',
      decidedAt: null,
    },
    isSampleCase: true,
  };
}

/**
 * Generates a clearly labelled deterministic offline demonstration simulation
 * for custom user-edited inputs when the user explicitly selects Offline Demo Mode.
 * Never presented as Live Gemini AI output.
 */
export function buildCustomOfflineDemoSimulation(input: DecisionInput): DecisionSimulation {
  // If matches an unmodified or linked sample case closely, adapt that sample's rich structure;
  // otherwise build a transparent deterministic heuristic demonstration grounded strictly in user fields.
  const matchedSample = SAMPLE_CASES.find((s) => s.id === input.sampleCaseId);
  const id = `DT-DEMO-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const now = new Date().toISOString();

  if (matchedSample && matchedSample.input.title.trim() === input.title.trim()) {
    const sim = buildSimulationFromSample(matchedSample, id);
    sim.input = { ...input };
    sim.scenarioControls.riskTolerance = input.riskTolerance;
    return sim;
  }

  const evidencePresent = Boolean(input.supportingEvidence?.trim());
  const riskPenalty = input.riskTolerance === 'low' ? 12 : input.riskTolerance === 'high' ? -6 : 0;

  const makeAgent = (
    role: AgentRole,
    score: number,
    summary: string,
    findings: string[],
    riskTitle: string,
    riskDesc: string,
    mitigation: string,
    rec: AgentAnalysis['recommendation']
  ): AgentExecutionSlot => ({
    role,
    displayName: AGENT_METADATA[role].name,
    status: 'completed',
    error: null,
    errorCode: null,
    durationMs: 0,
    analysis: {
      agentRole: role,
      agentName: AGENT_METADATA[role].name,
      feasibilityScore: Math.max(25, Math.min(85, score - riskPenalty)),
      summary,
      keyFindings: findings,
      evidenceReferences: [
        `Stated budget: ${input.availableBudget} | Timeline: ${input.implementationTimeline}`,
        `Stated constraints: ${input.knownConstraints.slice(0, 180)}`,
        evidencePresent
          ? 'Supporting evidence text was supplied by the user (evaluated deterministically in Offline Demo Mode).'
          : 'No additional supporting evidence document was supplied.',
      ],
      identifiedAssumptions: [
        `Relies on stated key assumptions: ${input.keyAssumptions.slice(0, 180)}`,
        'Assumes execution dependencies remain stable over the proposed timeline.',
      ],
      missingInformation: [
        'Independent sensitivity validation of cost and benefit baselines.',
        'Live Gemini AI analysis is disabled in Offline Demo Mode; switch to Live AI Mode for bespoke reasoning.',
      ],
      riskItems: [
        {
          title: riskTitle,
          description: riskDesc,
          severity: input.riskTolerance === 'low' ? 'high' : 'medium',
          likelihood: 'medium',
        },
      ],
      recommendedMitigations: [
        mitigation,
        'Run this custom decision in Live Gemini AI Mode for tailored domain reasoning.',
      ],
      recommendation: rec,
    },
  });

  const agents: Record<AgentRole, AgentExecutionSlot> = {
    financial: makeAgent(
      'financial',
      60,
      `Offline Demo heuristic review of "${input.title}": budget of ${input.availableBudget} over ${input.implementationTimeline} requires stress-testing against cost overruns and benefit lag.`,
      [
        `Proposed capital envelope is ${input.availableBudget} targeting: ${input.primaryObjective.slice(0, 160)}.`,
        'Downside liquidity and working-capital headroom should be validated before full commitment.',
      ],
      'Budget & Benefit Variance Exposure',
      'Unverified cost and return assumptions can extend payback significantly if adoption lags.',
      'Stage capital release into gated milestones tied to verified early KPIs.',
      'proceed_with_conditions'
    ),
    operational: makeAgent(
      'operational',
      56,
      `Offline Demo heuristic review: delivering "${input.proposedAction.slice(0, 100)}" within ${input.implementationTimeline} in ${input.industry} carries dependency and capacity bottlenecks.`,
      [
        `Key operational constraints identified by user: ${input.knownConstraints.slice(0, 180)}.`,
        'Phased piloting reduces execution disruption compared to single-step rollout.',
      ],
      'Delivery Timeline & Dependency Bottleneck',
      'Concurrent resource demands and external dependencies can slip the proposed timeline.',
      'Launch a bounded Phase 1 pilot with explicit rollback and readiness criteria.',
      'proceed_with_conditions'
    ),
    governance: makeAgent(
      'governance',
      58,
      `Offline Demo heuristic review: regulatory, data-privacy, contractual, and governance obligations for ${input.industry} (${input.organizationSize}) require qualified professional verification prior to execution.`,
      [
        'Exact statutory, contractual, and security approvals must be verified by legal and compliance counsel.',
        'Clear ownership, audit trails, and approval gates should be documented prior to implementation.',
      ],
      'Unverified Regulatory & Contractual Obligations',
      'Proceeding before confirming contractual, privacy, or permitting boundaries creates compliance liability.',
      'Complete a formal legal, privacy, and governance checklist prior to irrevocable spend.',
      'proceed_with_conditions'
    ),
    human: makeAgent(
      'human',
      62,
      `Offline Demo heuristic review: affected stakeholders (${input.stakeholdersAffected}) require transparent communication, change-readiness support, and equitable transition planning.`,
      [
        `Primary affected groups: ${input.stakeholdersAffected}.`,
        'Early stakeholder consultation reduces adoption friction and protects organisational trust.',
      ],
      'Stakeholder Adoption & Transition Friction',
      'Insufficient change management or unaddressed stakeholder concerns can stall expected outcomes.',
      'Engage stakeholder representatives early and allocate explicit transition/training support.',
      'proceed_with_conditions'
    ),
  };

  const adversarialReview: AdversarialReview = {
    overallTensionSummary:
      'Offline Demo cross-agent synthesis flags structural tension between delivering within the proposed timeline/budget and completing required governance checks, pilot validation, and stakeholder readiness.',
    consensusReached: false,
    conflicts: [
      {
        id: 'conf-custom-1',
        agentsInvolved: ['Financial Intelligence Agent', 'Operational Intelligence Agent'],
        conflictDescription:
          'Target timeline and budget discipline conflict with the contingency buffers and phased validation needed to absorb execution constraints.',
        supportingAgentFindings: [
          `Budget (${input.availableBudget}) and timeline (${input.implementationTimeline}) leave tight margin.`,
          'Operational readiness recommends gated phasing over immediate full commitment.',
        ],
        severity: 'high',
        proposedResolution:
          'Adopt a phased rollout that commits partial capital first and unlocks full spend after milestone verification.',
      },
      {
        id: 'conf-custom-2',
        agentsInvolved: ['Governance & Compliance Agent', 'Human & Societal Impact Agent'],
        conflictDescription:
          'Speed of rollout must be balanced against formal compliance verification and meaningful stakeholder consultation.',
        supportingAgentFindings: [
          'Governance requires pre-commitment professional legal/compliance checks.',
          `Stakeholders (${input.stakeholdersAffected}) require transparent onboarding prior to cutover.`,
        ],
        severity: 'medium',
        proposedResolution:
          'Run compliance verification and stakeholder workshops concurrently during a 30-day pre-launch gate.',
      },
    ],
    unsupportedAssumptions: [
      `User-stated assumptions (${input.keyAssumptions.slice(0, 140)}) have not yet been stress-tested against external evidence.`,
      'Offline Demo Mode applies deterministic heuristic templates rather than Live Gemini AI reasoning.',
    ],
    overlookedRisks: [
      'Second-order ripple effects on core operations while management focus shifts to this initiative.',
    ],
    ignoredDependencies: [
      'Pre-commitment legal/governance review and contingency funding sign-off.',
    ],
    informationRequiringVerification: [
      'Validated financial model including recurring operating costs and contingency reserves.',
      'Qualified legal/compliance sign-off specific to industry and jurisdiction.',
      'Live Gemini AI evaluation for deep domain-specific synthesis.',
    ],
  };

  const synthesis: DecisionSynthesis = {
    recommendedDecision: 'proceed_with_conditions',
    recommendedAlternative: 'phased',
    executiveSummary:
      `[Offline Demo Mode Heuristic] For "${input.title}", deterministic review recommends proceeding conditionally via a phased implementation rather than an immediate full commitment of ${input.availableBudget}. Validate core assumptions, governance requirements, and stakeholder readiness in Phase 1 before scaling. Switch to Live AI Mode for bespoke Gemini analysis.`,
    overallFeasibility: Math.max(35, Math.min(75, 59 - riskPenalty)),
    dfiBaseInputs: {
      financialStress: 54,
      operationalRisk: 58,
      conflictRisk: 50,
      evidenceGap: evidencePresent ? 46 : 68,
      stakeholderRisk: 48,
    },
    keyReasons: [
      'Phased execution limits upfront downside while testing key assumptions empirically.',
      'Governance and stakeholder prerequisites remain unverified prior to launch.',
      evidencePresent
        ? 'Supporting evidence was supplied, though quantitative sensitivity still warrants validation.'
        : 'Absence of supporting evidence elevates decision uncertainty.',
    ],
    majorUnresolvedRisks: [
      'Key cost/benefit assumptions and external constraints require empirical validation.',
      'Compliance, privacy, and contractual requirements need professional sign-off.',
    ],
    conditionsRequired: [
      'Validate financial downside and contingency reserve with finance leadership.',
      'Obtain legal/compliance review of applicable regulatory and contractual obligations.',
      'Define measurable Phase 1 pilot success criteria and stakeholder transition plan.',
    ],
    scenarios: [
      {
        id: 'optimistic',
        label: 'Optimistic Scenario',
        explicitAssumptions: [
          'Stated assumptions hold and rollout finishes on or ahead of schedule.',
          'Stakeholder adoption exceeds baseline expectations with minimal rework.',
        ],
        estimatedCostImpact: `Within ${input.availableBudget} envelope with strong positive net return.`,
        expectedOperationalOutcome: 'Smooth implementation achieving primary objective on schedule.',
        majorRisks: ['Scaling velocity still requires governance and quality monitoring.'],
        stakeholderImpact: `Positive outcome across ${input.stakeholdersAffected}.`,
        recommendedAction: 'Advance through gated milestones and expand once Phase 1 targets are met.',
      },
      {
        id: 'baseline',
        label: 'Baseline Scenario',
        explicitAssumptions: [
          'Modest timeline adjustment to accommodate governance checks and phased onboarding.',
          'Core benefits materialise gradually rather than immediately upon launch.',
        ],
        estimatedCostImpact: `Near ${input.availableBudget} with manageable variance under phased controls.`,
        expectedOperationalOutcome: 'Steady execution with controlled operational adjustments.',
        majorRisks: ['Constraint bottlenecks require proactive milestone management.'],
        stakeholderImpact: 'Constructive transition when communication and training are resourced.',
        recommendedAction: 'Implement in phases using explicit go/no-go decision gates.',
      },
      {
        id: 'adverse',
        label: 'Adverse Scenario',
        explicitAssumptions: [
          'Known constraints intensify, triggering budget overrun and timeline delay.',
          'Expected benefits fall short by 25–30% while governance issues stall launch.',
        ],
        estimatedCostImpact: 'Material budget overrun and extended payback horizon.',
        expectedOperationalOutcome: 'Disrupted operations and stalled adoption requiring costly remediation.',
        majorRisks: ['Capital lock-in, stakeholder pushback, and compliance delays.'],
        stakeholderImpact: `Elevated friction across ${input.stakeholdersAffected}.`,
        recommendedAction: 'Defer major spend and resolve root constraints before re-evaluating.',
      },
    ],
    alternatives: [
      {
        id: 'immediate',
        label: 'Implement Immediately',
        description: `Commit full ${input.availableBudget} to execute across the full scope within ${input.implementationTimeline}.`,
        estimatedUpfrontExposure: input.availableBudget,
        timeToValue: input.implementationTimeline,
        pros: ['Fastest theoretical path to full objective capture.'],
        cons: ['Highest downside exposure if assumptions fail.'],
        fitForCurrentContext: 'weak',
      },
      {
        id: 'phased',
        label: 'Implement in Phases',
        description: 'Validate high-uncertainty assumptions in a bounded Phase 1 before releasing full budget.',
        estimatedUpfrontExposure: '~50–60% of total budget in Phase 1',
        timeToValue: `${input.implementationTimeline} + validation gate`,
        pros: ['Limits downside exposure while preserving strategic upside.'],
        cons: ['Slightly longer path to full-scale rollout.'],
        fitForCurrentContext: 'strong',
      },
      {
        id: 'defer',
        label: 'Defer / Maintain Current Approach',
        description: 'Hold capital commitment until missing evidence and external constraints are resolved.',
        estimatedUpfrontExposure: 'Minimal discovery budget (~5–10%)',
        timeToValue: 'Deferred pending verification',
        pros: ['Preserves capital and eliminates near-term disruption risk.'],
        cons: ['Delays progress toward stated primary objective.'],
        fitForCurrentContext: 'moderate',
      },
    ],
    scenarioAssumptions: [
      'Generated in Offline Demo Mode using deterministic heuristics; switch to Live Gemini AI for full custom analysis.',
      'All projected metrics are estimates based on assumptions, not guaranteed future outcomes.',
    ],
    informationRequiringVerification: [
      'Verified financial model and sensitivity table.',
      'Legal, privacy, and compliance sign-off.',
      'Stakeholder readiness and operational dependency mapping.',
    ],
    prioritisedActionPlan: [
      {
        priority: 'P0',
        action: 'Verify core financial assumptions and complete compliance/governance pre-check.',
        owner: 'Decision Sponsor & Legal/Finance',
        timeframe: 'Weeks 1–2',
      },
      {
        priority: 'P1',
        action: 'Define bounded Phase 1 pilot scope, success metrics, and stakeholder onboarding plan.',
        owner: 'Delivery Lead',
        timeframe: 'Weeks 2–4',
      },
      {
        priority: 'P2',
        action: 'Review Phase 1 evidence at executive gate before authorising full rollout.',
        owner: 'Leadership Committee',
        timeframe: 'Post-Pilot Gate',
      },
    ],
  };

  return {
    id,
    createdAt: now,
    updatedAt: now,
    methodologyVersion: METHODOLOGY_VERSION,
    mode: 'offline_demo',
    modelUsed: 'Offline Demonstration Heuristic (Non-AI)',
    input: { ...input },
    agents,
    adversarialStatus: 'completed',
    adversarialError: null,
    adversarialReview,
    synthesisStatus: 'completed',
    synthesisError: null,
    synthesis,
    scenarioControls: {
      budgetOverrunPct: 0,
      revenueShortfallPct: 0,
      implementationDelayMonths: 0,
      riskTolerance: input.riskTolerance,
    },
    humanApproval: {
      status: 'pending',
      reviewerNotes: '',
      decidedAt: null,
    },
    isSampleCase: false,
  };
}
