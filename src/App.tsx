import { useEffect, useState, useCallback, useRef } from 'react';
import { Layout } from './components/Layout.tsx';
import { CommandCenter } from './views/CommandCenter.tsx';
import { DecisionInputView } from './views/DecisionInput.tsx';
import { AgentArena } from './views/AgentArena.tsx';
import { ScenarioLab } from './views/ScenarioLab.tsx';
import { DecisionPassport } from './views/DecisionPassport.tsx';
import { DecisionHistory } from './views/DecisionHistory.tsx';
import { HowItWorks } from './views/HowItWorks.tsx';
import {
  analyzeSpecialistAgentApi,
  ApiClientError,
  fetchServerHealth,
  runAdversarialReviewApi,
  runDecisionSynthesisApi,
} from './services/api.ts';
import {
  clearStoredSimulations,
  getStorageConsent,
  loadStoredSimulations,
  saveStoredSimulations,
  setStorageConsent,
} from './services/storage.ts';
import {
  buildCustomOfflineDemoSimulation,
  buildSimulationFromSample,
  SAMPLE_CASES,
  type SampleCaseDefinition,
} from './shared/sampleData.ts';
import {
  AGENT_METADATA,
  METHODOLOGY_VERSION,
  type AdversarialReview,
  type AgentAnalysis,
  type AgentExecutionSlot,
  type AgentRole,
  type DecisionInput,
  type DecisionSimulation,
  type ExecutionMode,
  type HumanApprovalStatus,
  type NavSection,
  type ScenarioControls,
  type ServerHealth,
} from './shared/types.ts';

const AGENT_ROLES: AgentRole[] = ['financial', 'operational', 'governance', 'human'];

function createInitialSimulations(): DecisionSimulation[] {
  const stored = loadStoredSimulations();
  if (stored.length > 0) return stored;
  return [buildSimulationFromSample(SAMPLE_CASES[0])];
}

function createEmptyAgentSlots(
  initialStatus: 'waiting' | 'analyzing'
): Record<AgentRole, AgentExecutionSlot> {
  return AGENT_ROLES.reduce((acc, role) => {
    acc[role] = {
      role,
      displayName: AGENT_METADATA[role].name,
      status: initialStatus,
      analysis: null,
      error: null,
      errorCode: null,
    };
    return acc;
  }, {} as Record<AgentRole, AgentExecutionSlot>);
}

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('command-center');
  const [simulations, setSimulations] = useState<DecisionSimulation[]>(
    createInitialSimulations
  );
  const [activeSimId, setActiveSimId] = useState<string | null>(() => {
    const initial = createInitialSimulations();
    return initial[0]?.id ?? null;
  });
  const [draftInput, setDraftInput] = useState<DecisionInput>(() => ({
    ...SAMPLE_CASES[0].input,
  }));
  const [executionMode, setExecutionMode] = useState<ExecutionMode>('offline_demo');
  const [serverHealth, setServerHealth] = useState<ServerHealth>({
    ok: false,
    liveAiConfigured: false,
    model: 'gemini-3.1-flash-lite',
    protocolVersion: METHODOLOGY_VERSION,
  });
  const [storageConsent, setStorageConsentState] = useState<boolean>(getStorageConsent);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isReEvaluating, setIsReEvaluating] = useState(false);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchServerHealth().then((health) => {
      if (!mounted) return;
      setServerHealth(health);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    saveStoredSimulations(simulations, storageConsent);
  }, [simulations, storageConsent]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const activeSimulation =
    simulations.find((s) => s.id === activeSimId) ?? simulations[0] ?? null;

  const updateSimulationById = useCallback(
    (simId: string, updater: (sim: DecisionSimulation) => DecisionSimulation) => {
      setSimulations((prev) =>
        prev.map((sim) => (sim.id === simId ? updater(sim) : sim))
      );
    },
    []
  );

  const executeDownstreamStages = useCallback(
    async (
      simId: string,
      decision: DecisionInput,
      completedAnalyses: AgentAnalysis[],
      scenarioOverrides?: ScenarioControls,
      signal?: AbortSignal
    ) => {
      if (signal?.aborted) return;

      updateSimulationById(simId, (sim) => ({
        ...sim,
        adversarialStatus: 'analyzing',
        adversarialError: null,
        updatedAt: new Date().toISOString(),
      }));

      let adversarialResult: AdversarialReview;
      try {
        const res = await runAdversarialReviewApi(decision, completedAnalyses, signal);
        if (signal?.aborted) return;
        adversarialResult = res.adversarialReview;
        updateSimulationById(simId, (sim) => ({
          ...sim,
          adversarialStatus: 'completed',
          adversarialReview: adversarialResult,
          adversarialError: null,
          updatedAt: new Date().toISOString(),
        }));
      } catch (err) {
        const isAborted = err instanceof ApiClientError && err.code === 'ABORTED';
        const msg =
          err instanceof ApiClientError
            ? err.message
            : 'Adversarial review failed unexpectedly.';
        updateSimulationById(simId, (sim) => ({
          ...sim,
          adversarialStatus: isAborted ? 'waiting' : 'failed',
          adversarialError: isAborted ? 'Cancelled by user.' : msg,
          synthesisStatus: 'waiting',
          updatedAt: new Date().toISOString(),
        }));
        return;
      }

      if (signal?.aborted) return;

      updateSimulationById(simId, (sim) => ({
        ...sim,
        synthesisStatus: 'analyzing',
        synthesisError: null,
        updatedAt: new Date().toISOString(),
      }));

      try {
        const synthRes = await runDecisionSynthesisApi(
          decision,
          completedAnalyses,
          adversarialResult,
          scenarioOverrides,
          signal
        );
        if (signal?.aborted) return;
        updateSimulationById(simId, (sim) => ({
          ...sim,
          synthesisStatus: 'completed',
          synthesis: synthRes.synthesis,
          synthesisError: null,
          updatedAt: new Date().toISOString(),
        }));
      } catch (err) {
        const isAborted = err instanceof ApiClientError && err.code === 'ABORTED';
        const msg =
          err instanceof ApiClientError
            ? err.message
            : 'Decision synthesis failed unexpectedly.';
        updateSimulationById(simId, (sim) => ({
          ...sim,
          synthesisStatus: isAborted ? 'waiting' : 'failed',
          synthesisError: isAborted ? 'Cancelled by user.' : msg,
          updatedAt: new Date().toISOString(),
        }));
      }
    },
    [updateSimulationById]
  );

  // Executes a subset of specialist agents in bounded batches of 2 (auto-throttling to 1 if HTTP 429 occurs)
  const executeAgentRoles = useCallback(
    async (
      simId: string,
      input: DecisionInput,
      rolesToRun: AgentRole[],
      existingAnalyses: Partial<Record<AgentRole, AgentAnalysis>>,
      signal: AbortSignal
    ): Promise<Partial<Record<AgentRole, AgentAnalysis>>> => {
      const collected: Partial<Record<AgentRole, AgentAnalysis>> = {
        ...existingAnalyses,
      };
      let rateLimited = false;

      const runSingleRole = async (role: AgentRole) => {
        if (signal.aborted) return;
        updateSimulationById(simId, (sim) => ({
          ...sim,
          agents: {
            ...sim.agents,
            [role]: {
              ...sim.agents[role],
              status: 'analyzing',
              error: null,
              errorCode: null,
            },
          },
          updatedAt: new Date().toISOString(),
        }));

        try {
          const res = await analyzeSpecialistAgentApi(input, role, signal);
          if (signal.aborted) return;
          collected[role] = res.analysis;
          updateSimulationById(simId, (sim) => ({
            ...sim,
            modelUsed: res.model,
            agents: {
              ...sim.agents,
              [role]: {
                ...sim.agents[role],
                status: 'completed',
                analysis: res.analysis,
                error: null,
                errorCode: null,
                durationMs: res.durationMs,
              },
            },
            updatedAt: new Date().toISOString(),
          }));
        } catch (err) {
          const isAborted = err instanceof ApiClientError && err.code === 'ABORTED';
          const code = err instanceof ApiClientError ? err.code : 'UNKNOWN';
          const status = err instanceof ApiClientError ? err.status : 0;
          if (status === 429 || code === 'QUOTA_EXHAUSTED') {
            rateLimited = true;
          }
          const msg =
            err instanceof ApiClientError
              ? err.message
              : 'Specialist agent request failed.';

          updateSimulationById(simId, (sim) => ({
            ...sim,
            agents: {
              ...sim.agents,
              [role]: {
                ...sim.agents[role],
                status: isAborted ? 'waiting' : 'failed',
                error: isAborted ? 'Cancelled by user.' : msg,
                errorCode: code,
              },
            },
            updatedAt: new Date().toISOString(),
          }));
        }
      };

      // Run specialist agents sequentially (1 in-flight request at a time) to avoid
      // concurrent API burst rate limits (HTTP 429) while streaming live per-agent progress.
      for (let idx = 0; idx < rolesToRun.length; idx++) {
        if (signal.aborted) break;
        const role = rolesToRun[idx];
        await runSingleRole(role);
        if (idx < rolesToRun.length - 1 && !signal.aborted) {
          await new Promise((resolve) => setTimeout(resolve, rateLimited ? 2000 : 750));
        }
      }

      return collected;
    },
    [updateSimulationById]
  );

  const handleCancelSimulation = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsSimulating(false);
    setIsReEvaluating(false);
    if (activeSimId) {
      updateSimulationById(activeSimId, (sim) => {
        const nextAgents = { ...sim.agents };
        for (const role of AGENT_ROLES) {
          if (nextAgents[role].status === 'analyzing') {
            nextAgents[role] = {
              ...nextAgents[role],
              status: 'failed',
              error: 'Analysis cancelled by user. Retry to continue.',
              errorCode: 'ABORTED',
            };
          }
        }
        return {
          ...sim,
          agents: nextAgents,
          adversarialStatus:
            sim.adversarialStatus === 'analyzing' ? 'waiting' : sim.adversarialStatus,
          synthesisStatus:
            sim.synthesisStatus === 'analyzing' ? 'waiting' : sim.synthesisStatus,
          updatedAt: new Date().toISOString(),
        };
      });
    }
  }, [activeSimId, updateSimulationById]);

  const handleRunSimulation = useCallback(
    async (input: DecisionInput, mode: ExecutionMode) => {
      setBannerError(null);
      setDraftInput(input);

      if (mode === 'offline_demo') {
        abortControllerRef.current?.abort();
        const demoSim = buildCustomOfflineDemoSimulation(input);
        setSimulations((prev) => [demoSim, ...prev]);
        setActiveSimId(demoSim.id);
        setActiveSection('agent-arena');
        return;
      }

      abortControllerRef.current?.abort();
      const controller = new AbortController();
      abortControllerRef.current = controller;

      const simId = `DT-LIVE-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      const now = new Date().toISOString();

      const liveSim: DecisionSimulation = {
        id: simId,
        createdAt: now,
        updatedAt: now,
        methodologyVersion: METHODOLOGY_VERSION,
        mode: 'live_ai',
        modelUsed: serverHealth.model || 'gemini-3.1-flash-lite',
        input: { ...input },
        agents: createEmptyAgentSlots('waiting'),
        adversarialStatus: 'waiting',
        adversarialError: null,
        adversarialReview: null,
        synthesisStatus: 'waiting',
        synthesisError: null,
        synthesis: null,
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

      setSimulations((prev) => [liveSim, ...prev]);
      setActiveSimId(simId);
      setActiveSection('agent-arena');
      setIsSimulating(true);

      try {
        const collected = await executeAgentRoles(
          simId,
          input,
          AGENT_ROLES,
          {},
          controller.signal
        );

        if (controller.signal.aborted) return;

        const completedAnalyses = AGENT_ROLES.map((r) => collected[r]).filter(
          (a): a is AgentAnalysis => Boolean(a)
        );

        if (completedAnalyses.length === 4) {
          await executeDownstreamStages(
            simId,
            input,
            completedAnalyses,
            liveSim.scenarioControls,
            controller.signal
          );
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Unexpected error during Live AI simulation.';
        setBannerError(msg);
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsSimulating(false);
      }
    },
    [executeAgentRoles, executeDownstreamStages, serverHealth.model]
  );

  // Retry only incomplete/failed steps while preserving all already-completed specialist responses
  const handleRetryIncompleteAnalysis = useCallback(async () => {
    if (!activeSimulation || isSimulating) return;
    setBannerError(null);

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const simId = activeSimulation.id;
    const existingAnalyses: Partial<Record<AgentRole, AgentAnalysis>> = {};
    const missingRoles: AgentRole[] = [];

    for (const role of AGENT_ROLES) {
      const slot = activeSimulation.agents[role];
      if (slot?.status === 'completed' && slot.analysis) {
        existingAnalyses[role] = slot.analysis;
      } else {
        missingRoles.push(role);
      }
    }

    setIsSimulating(true);
    try {
      const collected =
        missingRoles.length > 0
          ? await executeAgentRoles(
              simId,
              activeSimulation.input,
              missingRoles,
              existingAnalyses,
              controller.signal
            )
          : existingAnalyses;

      if (controller.signal.aborted) return;

      const completedAnalyses = AGENT_ROLES.map((r) => collected[r]).filter(
        (a): a is AgentAnalysis => Boolean(a)
      );

      if (completedAnalyses.length === 4) {
        if (
          activeSimulation.adversarialStatus === 'completed' &&
          activeSimulation.adversarialReview
        ) {
          // Only synthesis is needed
          updateSimulationById(simId, (sim) => ({
            ...sim,
            synthesisStatus: 'analyzing',
            synthesisError: null,
          }));
          try {
            const synthRes = await runDecisionSynthesisApi(
              activeSimulation.input,
              completedAnalyses,
              activeSimulation.adversarialReview,
              activeSimulation.scenarioControls,
              controller.signal
            );
            if (!controller.signal.aborted) {
              updateSimulationById(simId, (sim) => ({
                ...sim,
                synthesisStatus: 'completed',
                synthesis: synthRes.synthesis,
                synthesisError: null,
                updatedAt: new Date().toISOString(),
              }));
            }
          } catch (err) {
            const msg =
              err instanceof ApiClientError ? err.message : 'Synthesis retry failed.';
            updateSimulationById(simId, (sim) => ({
              ...sim,
              synthesisStatus: 'failed',
              synthesisError: msg,
            }));
          }
        } else {
          await executeDownstreamStages(
            simId,
            activeSimulation.input,
            completedAnalyses,
            activeSimulation.scenarioControls,
            controller.signal
          );
        }
      }
    } catch (err) {
      setBannerError(
        err instanceof Error ? err.message : 'Unable to retry incomplete analysis.'
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsSimulating(false);
    }
  }, [
    activeSimulation,
    executeAgentRoles,
    executeDownstreamStages,
    isSimulating,
    updateSimulationById,
  ]);

  const handleRetryAgent = useCallback(
    async (role: AgentRole) => {
      if (!activeSimulation) return;
      const simId = activeSimulation.id;

      const controller = new AbortController();
      abortControllerRef.current = controller;
      setIsSimulating(true);

      try {
        const existingAnalyses: Partial<Record<AgentRole, AgentAnalysis>> = {};
        for (const r of AGENT_ROLES) {
          if (r !== role && activeSimulation.agents[r]?.analysis) {
            existingAnalyses[r] = activeSimulation.agents[r].analysis!;
          }
        }

        const collected = await executeAgentRoles(
          simId,
          activeSimulation.input,
          [role],
          existingAnalyses,
          controller.signal
        );

        if (controller.signal.aborted) return;

        const allFour = AGENT_ROLES.map((r) => collected[r]).filter(
          (a): a is AgentAnalysis => Boolean(a)
        );
        if (allFour.length === 4 && activeSimulation.adversarialStatus !== 'completed') {
          await executeDownstreamStages(
            simId,
            activeSimulation.input,
            allFour,
            activeSimulation.scenarioControls,
            controller.signal
          );
        }
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
        setIsSimulating(false);
      }
    },
    [activeSimulation, executeAgentRoles, executeDownstreamStages]
  );

  const handleRetryAdversarial = useCallback(async () => {
    if (!activeSimulation) return;
    const completedAnalyses = AGENT_ROLES.map(
      (r) => activeSimulation.agents[r]?.analysis
    ).filter((a): a is AgentAnalysis => Boolean(a));
    if (completedAnalyses.length === 0) return;

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsSimulating(true);
    try {
      await executeDownstreamStages(
        activeSimulation.id,
        activeSimulation.input,
        completedAnalyses,
        activeSimulation.scenarioControls,
        controller.signal
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsSimulating(false);
    }
  }, [activeSimulation, executeDownstreamStages]);

  const handleRetrySynthesis = useCallback(async () => {
    if (!activeSimulation || !activeSimulation.adversarialReview) return;
    const simId = activeSimulation.id;
    const completedAnalyses = AGENT_ROLES.map(
      (r) => activeSimulation.agents[r]?.analysis
    ).filter((a): a is AgentAnalysis => Boolean(a));

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsSimulating(true);

    updateSimulationById(simId, (sim) => ({
      ...sim,
      synthesisStatus: 'analyzing',
      synthesisError: null,
    }));

    try {
      const res = await runDecisionSynthesisApi(
        activeSimulation.input,
        completedAnalyses,
        activeSimulation.adversarialReview,
        activeSimulation.scenarioControls,
        controller.signal
      );
      if (!controller.signal.aborted) {
        updateSimulationById(simId, (sim) => ({
          ...sim,
          synthesisStatus: 'completed',
          synthesis: res.synthesis,
          synthesisError: null,
          updatedAt: new Date().toISOString(),
        }));
      }
    } catch (err) {
      const msg =
        err instanceof ApiClientError ? err.message : 'Synthesis retry failed.';
      updateSimulationById(simId, (sim) => ({
        ...sim,
        synthesisStatus: 'failed',
        synthesisError: msg,
      }));
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsSimulating(false);
    }
  }, [activeSimulation, updateSimulationById]);

  const handleSwitchActiveToOfflineDemo = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsSimulating(false);
    setIsReEvaluating(false);
    setExecutionMode('offline_demo');
    if (!activeSimulation) return;
    const demoSim = buildCustomOfflineDemoSimulation(activeSimulation.input);
    setSimulations((prev) => [demoSim, ...prev]);
    setActiveSimId(demoSim.id);
    setBannerError(null);
  }, [activeSimulation]);

  const handleUpdateScenarioControls = useCallback(
    (controls: ScenarioControls) => {
      if (!activeSimulation) return;
      updateSimulationById(activeSimulation.id, (sim) => ({
        ...sim,
        scenarioControls: controls,
        updatedAt: new Date().toISOString(),
      }));
    },
    [activeSimulation, updateSimulationById]
  );

  const handleReEvaluateWithAi = useCallback(async () => {
    if (!activeSimulation) return;
    setBannerError(null);

    if (executionMode === 'offline_demo' || !serverHealth.liveAiConfigured) {
      setBannerError(
        !serverHealth.liveAiConfigured
          ? 'Live Gemini AI requires GEMINI_API_KEY configured on the server. Deterministic scenario calculations already updated instantaneously.'
          : 'Switch execution mode to Live AI in the sidebar to run a fresh Gemini synthesis with these stress parameters.'
      );
      return;
    }

    const completedAnalyses = AGENT_ROLES.map(
      (r) => activeSimulation.agents[r]?.analysis
    ).filter((a): a is AgentAnalysis => Boolean(a));

    if (completedAnalyses.length === 0 || !activeSimulation.adversarialReview) {
      setBannerError(
        'Complete specialist agents and adversarial review before AI re-evaluation.'
      );
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsReEvaluating(true);
    try {
      const res = await runDecisionSynthesisApi(
        activeSimulation.input,
        completedAnalyses,
        activeSimulation.adversarialReview,
        activeSimulation.scenarioControls,
        controller.signal
      );
      if (!controller.signal.aborted) {
        updateSimulationById(activeSimulation.id, (sim) => ({
          ...sim,
          mode: 'live_ai',
          modelUsed: res.model,
          synthesisStatus: 'completed',
          synthesis: res.synthesis,
          synthesisError: null,
          updatedAt: new Date().toISOString(),
        }));
      }
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to re-evaluate scenario with Gemini AI.';
      setBannerError(msg);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setIsReEvaluating(false);
    }
  }, [
    activeSimulation,
    executionMode,
    serverHealth.liveAiConfigured,
    updateSimulationById,
  ]);

  const handleLoadSampleDemo = (sample: SampleCaseDefinition) => {
    setBannerError(null);
    setExecutionMode('offline_demo');
    const existing = simulations.find(
      (s) =>
        s.isSampleCase &&
        s.input.sampleCaseId === sample.id &&
        s.mode === 'offline_demo'
    );
    if (existing) {
      setActiveSimId(existing.id);
      setActiveSection('agent-arena');
      return;
    }
    const fresh = buildSimulationFromSample(
      sample,
      `DT-${sample.id.slice(0, 3).toUpperCase()}-DEMO-${String(simulations.length + 1).padStart(2, '0')}`
    );
    setSimulations((prev) => [fresh, ...prev]);
    setActiveSimId(fresh.id);
    setActiveSection('agent-arena');
  };

  const handleEditSampleInForm = (sample: SampleCaseDefinition) => {
    setDraftInput({ ...sample.input });
    setActiveSection('new-decision');
  };

  const handleUpdateApproval = (
    status: HumanApprovalStatus,
    reviewerNotes: string
  ) => {
    if (!activeSimulation) return;
    updateSimulationById(activeSimulation.id, (sim) => ({
      ...sim,
      humanApproval: {
        status,
        reviewerNotes,
        decidedAt: new Date().toISOString(),
      },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleDuplicateSimulation = (simId: string) => {
    const found = simulations.find((s) => s.id === simId);
    if (!found) return;
    setDraftInput({
      ...found.input,
      title: `${found.input.title} (Copy)`,
      sampleCaseId: undefined,
    });
    setActiveSection('new-decision');
  };

  const handleDeleteSimulation = (simId: string) => {
    setSimulations((prev) => {
      const next = prev.filter((s) => s.id !== simId);
      if (activeSimId === simId) {
        setActiveSimId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleClearHistory = () => {
    clearStoredSimulations();
    setSimulations([]);
    setActiveSimId(null);
  };

  const handleToggleStorageConsent = (granted: boolean) => {
    setStorageConsent(granted);
    setStorageConsentState(granted);
  };

  return (
    <Layout
      activeSection={activeSection}
      onNavigate={(section) => {
        setBannerError(null);
        setActiveSection(section);
      }}
      activeDecisionTitle={activeSimulation?.input?.title ?? null}
      executionMode={executionMode}
      onChangeMode={(mode) => {
        setBannerError(null);
        setExecutionMode(mode);
      }}
      serverHealth={serverHealth}
    >
      {bannerError && (
        <div
          role="alert"
          className="no-print mb-6 p-4 rounded-xl bg-[#202233] border border-[#F5BC62]/60 flex items-center justify-between gap-4 text-xs sm:text-sm text-[#F2F0F7]"
        >
          <span>{bannerError}</span>
          <button
            type="button"
            onClick={() => setBannerError(null)}
            className="text-xs font-medium text-[#D6B77C] hover:text-[#F2F0F7] shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {activeSection === 'command-center' && (
        <CommandCenter
          simulations={simulations}
          activeSimulation={activeSimulation}
          executionMode={executionMode}
          serverHealth={serverHealth}
          onStartNewDecision={() => setActiveSection('new-decision')}
          onLoadSampleDemo={handleLoadSampleDemo}
          onEditSampleInForm={handleEditSampleInForm}
          onSelectSimulation={(id, dest = 'decision-passport') => {
            setActiveSimId(id);
            setActiveSection(dest);
          }}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === 'new-decision' && (
        <DecisionInputView
          key={draftInput.title + (draftInput.sampleCaseId ?? '')}
          initialInput={draftInput}
          executionMode={executionMode}
          onChangeMode={setExecutionMode}
          serverHealth={serverHealth}
          isSimulating={isSimulating}
          onRunSimulation={handleRunSimulation}
        />
      )}

      {activeSection === 'agent-arena' && (
        <AgentArena
          simulation={activeSimulation}
          isSimulating={isSimulating}
          onCancelSimulation={handleCancelSimulation}
          onRetryIncomplete={handleRetryIncompleteAnalysis}
          onRetryAgent={handleRetryAgent}
          onRetryAdversarial={handleRetryAdversarial}
          onRetrySynthesis={handleRetrySynthesis}
          onSwitchToOfflineDemo={handleSwitchActiveToOfflineDemo}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === 'scenario-lab' && (
        <ScenarioLab
          simulation={activeSimulation}
          isReEvaluating={isReEvaluating}
          onUpdateControls={handleUpdateScenarioControls}
          onReEvaluateWithAi={handleReEvaluateWithAi}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === 'decision-passport' && (
        <DecisionPassport
          key={activeSimulation?.id ?? 'none'}
          simulation={activeSimulation}
          onUpdateApproval={handleUpdateApproval}
          onNavigate={setActiveSection}
        />
      )}

      {activeSection === 'decision-history' && (
        <DecisionHistory
          simulations={simulations}
          activeSimulationId={activeSimulation?.id ?? null}
          storageConsent={storageConsent}
          onToggleStorageConsent={handleToggleStorageConsent}
          onOpenSimulation={(id, dest) => {
            setActiveSimId(id);
            setActiveSection(dest);
          }}
          onDuplicateSimulation={handleDuplicateSimulation}
          onDeleteSimulation={handleDeleteSimulation}
          onClearHistory={handleClearHistory}
        />
      )}

      {activeSection === 'how-it-works' && (
        <HowItWorks onNavigate={setActiveSection} />
      )}
    </Layout>
  );
}
