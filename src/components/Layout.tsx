import React, { useState } from 'react';
import {
  LayoutDashboard,
  FilePlus2,
  Users,
  SlidersHorizontal,
  FileCheck2,
  History,
  BookOpen,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  Plus,
  AlertTriangle,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { DecisionTwinLogo } from './Logo.tsx';
import type { ExecutionMode, NavSection, ServerHealth } from '../shared/types.ts';

interface LayoutProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  activeDecisionTitle: string | null;
  executionMode: ExecutionMode;
  onChangeMode: (mode: ExecutionMode) => void;
  serverHealth: ServerHealth;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'command-center', label: 'Command Center', icon: LayoutDashboard },
  { id: 'new-decision', label: 'New Decision', icon: FilePlus2 },
  { id: 'agent-arena', label: 'Agent Arena', icon: Users },
  { id: 'scenario-lab', label: 'Scenario Lab', icon: SlidersHorizontal },
  { id: 'decision-passport', label: 'Decision Passport', icon: FileCheck2 },
  { id: 'decision-history', label: 'Decision History', icon: History },
  { id: 'how-it-works', label: 'How It Works', icon: BookOpen },
];

export function Layout({
  activeSection,
  onNavigate,
  activeDecisionTitle,
  executionMode,
  onChangeMode,
  serverHealth,
  children,
}: LayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const activeNavLabel =
    NAV_ITEMS.find((item) => item.id === activeSection)?.label ?? 'Command Center';

  const handleNavClick = (id: NavSection) => {
    onNavigate(id);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0D0E17] text-[#F2F0F7] flex flex-col lg:flex-row">
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={`no-print hidden lg:flex flex-col shrink-0 bg-[#171925] border-r border-[#2E3043] transition-[width] duration-200 sticky top-0 h-screen ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[256px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-[#2E3043]">
          <button
            type="button"
            onClick={() => handleNavClick('command-center')}
            className="flex items-center gap-3 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B87F5] rounded-md"
            title="Decision Twin AI"
          >
            <DecisionTwinLogo size={32} className="shrink-0" />
            {!sidebarCollapsed && (
              <span className="font-display font-semibold text-[15px] tracking-tight text-[#F2F0F7] whitespace-nowrap truncate">
                Decision Twin AI
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="p-1.5 text-[#A0A3B5] hover:text-[#F2F0F7] hover:bg-[#202233] rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B87F5]"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9B87F5] ${
                  isActive
                    ? 'bg-[#202233] text-[#F2F0F7] border border-[#2E3043]'
                    : 'text-[#A0A3B5] hover:text-[#F2F0F7] hover:bg-[#202233]/60 border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#9B87F5]' : 'text-[#A0A3B5]'
                  }`}
                />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Execution Mode Switcher in Sidebar Footer */}
        <div className="p-3 border-t border-[#2E3043] space-y-3">
          {!sidebarCollapsed ? (
            <>
              <div className="space-y-1.5">
                <p className="text-[11px] font-medium text-[#A0A3B5] px-1">
                  Execution Mode
                </p>
                <div
                  role="group"
                  aria-label="Execution mode switcher"
                  className="grid grid-cols-2 gap-1 p-1 bg-[#0D0E17] border border-[#2E3043] rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => onChangeMode('offline_demo')}
                    className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      executionMode === 'offline_demo'
                        ? 'bg-[#202233] text-[#D6B77C]'
                        : 'text-[#A0A3B5] hover:text-[#F2F0F7]'
                    }`}
                  >
                    Offline Demo
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeMode('live_ai')}
                    className={`px-2 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      executionMode === 'live_ai'
                        ? 'bg-[#202233] text-[#9B87F5]'
                        : 'text-[#A0A3B5] hover:text-[#F2F0F7]'
                    }`}
                  >
                    Live AI
                  </button>
                </div>
                <p className="text-[11px] text-[#A0A3B5] px-1 leading-snug">
                  {executionMode === 'live_ai'
                    ? serverHealth.liveAiConfigured
                      ? `Gemini API ready (${serverHealth.model})`
                      : 'No server GEMINI_API_KEY detected'
                    : 'Pre-authored deterministic demos'}
                </p>
              </div>
              <div className="pt-2 border-t border-[#2E3043]/70 px-1">
                <p className="text-[11px] font-semibold text-[#D6B77C] tracking-wide">
                  INNOVEXERA
                </p>
                <p className="text-[11px] text-[#A0A3B5]">
                  BUILD 2036 · DTIP v1.0
                </p>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() =>
                onChangeMode(executionMode === 'live_ai' ? 'offline_demo' : 'live_ai')
              }
              title={`Current mode: ${
                executionMode === 'live_ai' ? 'Live Gemini AI' : 'Offline Demo Mode'
              }. Click to switch.`}
              className="w-full flex items-center justify-center p-2 rounded-lg bg-[#0D0E17] border border-[#2E3043] text-[#A0A3B5] hover:text-[#F2F0F7]"
            >
              {executionMode === 'live_ai' ? (
                <Wifi className="w-4 h-4 text-[#9B87F5]" />
              ) : (
                <WifiOff className="w-4 h-4 text-[#D6B77C]" />
              )}
            </button>
          )}
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileDrawerOpen && (
        <div
          className="no-print fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          <div
            className="fixed inset-0 bg-black/70"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-[#171925] border-r border-[#2E3043] flex flex-col h-full z-10">
            <div className="h-14 px-4 flex items-center justify-between border-b border-[#2E3043]">
              <div className="flex items-center gap-2.5">
                <DecisionTwinLogo size={28} />
                <span className="font-display font-semibold text-sm text-[#F2F0F7]">
                  Decision Twin AI
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-[#A0A3B5] hover:text-[#F2F0F7] rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#202233] text-[#F2F0F7] border border-[#2E3043]'
                        : 'text-[#A0A3B5] hover:text-[#F2F0F7]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive ? 'text-[#9B87F5]' : 'text-[#A0A3B5]'
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-[#2E3043] space-y-2">
              <p className="text-xs text-[#A0A3B5]">Execution Mode</p>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#0D0E17] border border-[#2E3043] rounded-lg">
                <button
                  type="button"
                  onClick={() => onChangeMode('offline_demo')}
                  className={`py-2 text-xs font-medium rounded-md ${
                    executionMode === 'offline_demo'
                      ? 'bg-[#202233] text-[#D6B77C]'
                      : 'text-[#A0A3B5]'
                  }`}
                >
                  Offline Demo
                </button>
                <button
                  type="button"
                  onClick={() => onChangeMode('live_ai')}
                  className={`py-2 text-xs font-medium rounded-md ${
                    executionMode === 'live_ai'
                      ? 'bg-[#202233] text-[#9B87F5]'
                      : 'text-[#A0A3B5]'
                  }`}
                >
                  Live AI
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Top Navigation Bar */}
        <header className="no-print sticky top-0 z-30 h-14 lg:h-16 bg-[#0D0E17]/95 backdrop-blur-sm border-b border-[#2E3043] px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 -ml-2 text-[#A0A3B5] hover:text-[#F2F0F7] rounded-md"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="font-display font-semibold text-[#F2F0F7] whitespace-nowrap shrink-0">
                {activeNavLabel}
              </span>
              {activeDecisionTitle && (
                <>
                  <span className="text-[#2E3043] hidden sm:inline" aria-hidden="true">
                    /
                  </span>
                  <span className="text-[#A0A3B5] truncate hidden sm:inline max-w-[260px] md:max-w-[400px]">
                    {activeDecisionTitle}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('new-decision')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B77C]"
            >
              <Plus className="w-4 h-4" />
              <span>New Decision</span>
            </button>
          </div>
        </header>

        {/* Persistent Offline Demo Mode Label */}
        {executionMode === 'offline_demo' && (
          <div className="no-print bg-[#171925] border-b border-[#2E3043] px-4 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#D6B77C]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span className="font-semibold">Offline Demo Mode Active</span>
              <span className="text-[#A0A3B5] hidden sm:inline">
                · Using pre-authored deterministic datasets and scenario calculators (no live Gemini API calls).
              </span>
            </div>
            <button
              type="button"
              onClick={() => onChangeMode('live_ai')}
              className="text-[#9B87F5] hover:text-[#F2F0F7] font-medium underline underline-offset-4 whitespace-nowrap"
            >
              {serverHealth.liveAiConfigured
                ? 'Switch to Live Gemini AI'
                : 'Try Live AI Mode'}
            </button>
          </div>
        )}

        {/* Active Workspace Viewport */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </main>

        {/* Quiet Governance Disclaimer Footer */}
        <footer className="no-print border-t border-[#2E3043] px-4 lg:px-8 py-4 text-xs text-[#A0A3B5]">
          <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <p className="leading-relaxed">
              Decision Twin AI provides transparent decision-support simulations and experimental heuristic scores—not guaranteed future predictions or professional financial, legal, compliance, or medical advice.
            </p>
            <p className="whitespace-nowrap shrink-0 text-[#A0A3B5]/80">
              INNOVEXERA · Simulate Before You Decide
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
