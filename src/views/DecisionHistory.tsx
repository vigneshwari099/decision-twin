import { useState } from 'react';
import {
  History,
  FileCheck2,
  Copy,
  Trash2,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import { calculateDfi } from '../shared/scoring.ts';
import { formatApprovalStatus, formatRecommendation } from '../shared/exportUtils.ts';
import type { DecisionSimulation, NavSection } from '../shared/types.ts';

interface DecisionHistoryProps {
  simulations: DecisionSimulation[];
  activeSimulationId: string | null;
  storageConsent: boolean;
  onToggleStorageConsent: (granted: boolean) => void;
  onOpenSimulation: (simId: string, destination: NavSection) => void;
  onDuplicateSimulation: (simId: string) => void;
  onDeleteSimulation: (simId: string) => void;
  onClearHistory: () => void;
}

export function DecisionHistory({
  simulations,
  activeSimulationId,
  storageConsent,
  onToggleStorageConsent,
  onOpenSimulation,
  onDuplicateSimulation,
  onDeleteSimulation,
  onClearHistory,
}: DecisionHistoryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | 'live_ai' | 'offline_demo'>('all');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = simulations.filter((sim) => {
    const matchesMode = modeFilter === 'all' || sim.mode === modeFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      sim.input.title.toLowerCase().includes(q) ||
      sim.input.industry.toLowerCase().includes(q) ||
      sim.id.toLowerCase().includes(q);
    return matchesMode && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F2F0F7]">
            Decision History
          </h1>
          <p className="text-sm text-[#A0A3B5] mt-1">
            Reopen Decision Passports, inspect Agent Arena outputs, duplicate prior cases into the editor, or remove local records.
          </p>
        </div>

        {simulations.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <span className="text-xs text-[#F08080]">Clear all local records?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#F08080] text-[#0D0E17]"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043]"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-[#F08080] bg-[#171925] border border-[#2E3043] hover:border-[#F08080]/60 whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Local History</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Privacy Notice & Explicit Consent Toggle */}
      <section className="bg-[#171925] border border-[#2E3043] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-[#D6B77C] shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-[#F2F0F7]">
              Browser Local Storage & Privacy Notice
            </p>
            <p className="text-[#A0A3B5] leading-relaxed">
              Non-sensitive built-in demonstration simulations are stored locally for quick review. Custom user-provided business context is only saved to browser <code className="font-mono text-[#F2F0F7]">localStorage</code> if you explicitly enable consent below. Uploaded supporting evidence documents are never persisted to browser storage.
            </p>
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#F2F0F7] cursor-pointer shrink-0 select-none bg-[#0D0E17] border border-[#2E3043] px-4 py-2.5 rounded-lg">
          <input
            type="checkbox"
            checked={storageConsent}
            onChange={(e) => onToggleStorageConsent(e.target.checked)}
            className="w-4 h-4 accent-[#9B87F5] rounded"
          />
          <span>Consent to save custom simulations locally</span>
        </label>
      </section>

      {/* Search & Mode Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#A0A3B5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by decision title, industry, or ID..."
            aria-label="Search decision history"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#171925] border border-[#2E3043] text-sm text-[#F2F0F7] placeholder-[#A0A3B5]/60 focus:outline-none focus:ring-2 focus:ring-[#9B87F5]"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-[#171925] border border-[#2E3043] rounded-lg self-start sm:self-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'offline_demo', label: 'Offline Demo' },
              { id: 'live_ai', label: 'Live AI' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setModeFilter(tab.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                modeFilter === tab.id
                  ? 'bg-[#202233] text-[#F2F0F7]'
                  : 'text-[#A0A3B5] hover:text-[#F2F0F7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* History Records List */}
      {filtered.length === 0 ? (
        <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-10 text-center space-y-3">
          <History className="w-7 h-7 text-[#A0A3B5] mx-auto" />
          <p className="text-sm font-medium text-[#F2F0F7]">
            No matching decision simulations found
          </p>
          <p className="text-xs text-[#A0A3B5]">
            Adjust your filter or start a new simulation from the Command Center.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((sim) => {
            const dfi = sim.synthesis
              ? calculateDfi(sim.synthesis.dfiBaseInputs, sim.scenarioControls)
              : null;
            const isActive = sim.id === activeSimulationId;

            return (
              <article
                key={sim.id}
                className={`bg-[#171925] rounded-xl p-5 border flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  isActive ? 'border-[#9B87F5]' : 'border-[#2E3043]'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A0A3B5]">
                    <span className="font-mono text-[#9B87F5]">{sim.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {sim.mode === 'live_ai' ? 'Live Gemini AI' : 'Offline Demo'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(sim.createdAt).toLocaleString()}</span>
                    {!sim.isSampleCase && !storageConsent && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#F5BC62]">Session-only (not saved to localStorage)</span>
                      </>
                    )}
                  </div>

                  <h2 className="font-display text-base font-semibold text-[#F2F0F7]">
                    {sim.input.title}
                  </h2>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#A0A3B5]">
                    <span>
                      Recommendation:{' '}
                      <strong className="text-[#F2F0F7]">
                        {formatRecommendation(sim.synthesis?.recommendedDecision)}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      DFI:{' '}
                      <strong className="text-[#D6B77C]">
                        {dfi ? `${dfi.score}/100 (${dfi.classification})` : 'Incomplete'}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatApprovalStatus(sim.humanApproval.status)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenSimulation(sim.id, 'agent-arena')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#9B87F5] whitespace-nowrap"
                  >
                    <Users className="w-3.5 h-3.5 text-[#9B87F5]" />
                    <span>Arena</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSimulation(sim.id, 'decision-passport')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#D6B77C] text-[#0D0E17] hover:bg-[#E2C995] whitespace-nowrap"
                  >
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>Open Passport</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateSimulation(sim.id)}
                    title="Duplicate into Decision Editor"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#A0A3B5] hover:text-[#F2F0F7] border border-[#2E3043] whitespace-nowrap"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSimulation(sim.id)}
                    aria-label={`Delete ${sim.input.title}`}
                    className="p-2 rounded-lg text-[#A0A3B5] hover:text-[#F08080] bg-[#202233] border border-[#2E3043]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
