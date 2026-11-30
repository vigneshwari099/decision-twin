import {
  AGENT_METADATA,
  type AgentRole,
  type DecisionSimulation,
} from '../shared/types.ts';

const HISTORY_STORAGE_KEY = 'dtip_decision_history_v1';
const CONSENT_STORAGE_KEY = 'dtip_history_consent_v1';
const MAX_STORED_ITEMS = 25;
const ROLES: AgentRole[] = ['financial', 'operational', 'governance', 'human'];

export function getStorageConsent(): boolean {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY) === 'granted';
  } catch {
    return false;
  }
}

export function setStorageConsent(granted: boolean): void {
  try {
    if (granted) {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, 'granted');
    } else {
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage unavailability
  }
}

/**
 * Strips potentially confidential uploaded evidence text before writing to localStorage.
 * Ensures confidential user documents are never silently persisted in the browser.
 */
function sanitizeForLocalStorage(sim: DecisionSimulation): DecisionSimulation {
  return {
    ...sim,
    input: {
      ...sim.input,
      supportingEvidence: sim.isSampleCase ? sim.input.supportingEvidence : '',
      supportingEvidenceFileName: '',
    },
  };
}

function isValidStoredSimulation(raw: unknown): raw is DecisionSimulation {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  if (typeof s.id !== 'string' || !s.input || typeof s.input !== 'object') {
    return false;
  }
  const input = s.input as Record<string, unknown>;
  if (typeof input.title !== 'string' || !input.title.trim()) return false;
  if (!s.agents || typeof s.agents !== 'object') return false;

  const agents = s.agents as Record<string, unknown>;
  for (const role of ROLES) {
    if (!agents[role] || typeof agents[role] !== 'object') return false;
  }
  return true;
}

function normalizeLoadedSimulation(sim: DecisionSimulation): DecisionSimulation {
  // Ensure any stale "analyzing" status from a previously interrupted session is reset cleanly
  const normalizedAgents = ROLES.reduce((acc, role) => {
    const slot = sim.agents[role];
    acc[role] = {
      role,
      displayName: slot?.displayName || AGENT_METADATA[role].name,
      status: slot?.status === 'analyzing' ? 'failed' : slot?.status ?? 'waiting',
      analysis: slot?.analysis ?? null,
      error:
        slot?.status === 'analyzing'
          ? 'Previous analysis session was interrupted. Retry to resume.'
          : slot?.error ?? null,
      errorCode: slot?.errorCode ?? null,
      durationMs: slot?.durationMs,
    };
    return acc;
  }, {} as DecisionSimulation['agents']);

  return {
    ...sim,
    agents: normalizedAgents,
    adversarialStatus:
      sim.adversarialStatus === 'analyzing' ? 'waiting' : sim.adversarialStatus ?? 'waiting',
    synthesisStatus:
      sim.synthesisStatus === 'analyzing' ? 'waiting' : sim.synthesisStatus ?? 'waiting',
    scenarioControls: {
      budgetOverrunPct: Number(sim.scenarioControls?.budgetOverrunPct) || 0,
      revenueShortfallPct: Number(sim.scenarioControls?.revenueShortfallPct) || 0,
      implementationDelayMonths:
        Number(sim.scenarioControls?.implementationDelayMonths) || 0,
      riskTolerance: sim.scenarioControls?.riskTolerance ?? sim.input.riskTolerance ?? 'medium',
    },
    humanApproval: {
      status: sim.humanApproval?.status ?? 'pending',
      reviewerNotes: sim.humanApproval?.reviewerNotes ?? '',
      decidedAt: sim.humanApproval?.decidedAt ?? null,
    },
  };
}

export function loadStoredSimulations(): DecisionSimulation[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidStoredSimulation)
      .map(normalizeLoadedSimulation);
  } catch {
    return [];
  }
}

export function saveStoredSimulations(
  simulations: DecisionSimulation[],
  hasCustomConsent: boolean
): void {
  try {
    // Always allow persisting built-in non-sensitive demo simulations;
    // only persist user-authored custom simulations when explicit consent is granted.
    const eligible = simulations
      .filter((sim) => sim.isSampleCase || hasCustomConsent)
      .slice(0, MAX_STORED_ITEMS)
      .map(sanitizeForLocalStorage);

    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(eligible));
  } catch {
    // Ignore quota or privacy-mode storage errors
  }
}

export function clearStoredSimulations(): void {
  try {
    window.localStorage.removeItem(HISTORY_STORAGE_KEY);
  } catch {
    // Ignore storage unavailability
  }
}
