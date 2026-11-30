import React, { useState } from 'react';
import {
  Play,
  Upload,
  AlertCircle,
  FileText,
  X,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { SAMPLE_CASES } from '../shared/sampleData.ts';
import {
  DecisionInputSchema,
  type DecisionInput,
  type ExecutionMode,
  type RiskTolerance,
  type ServerHealth,
} from '../shared/types.ts';

interface DecisionInputViewProps {
  initialInput: DecisionInput;
  executionMode: ExecutionMode;
  onChangeMode: (mode: ExecutionMode) => void;
  serverHealth: ServerHealth;
  isSimulating: boolean;
  onRunSimulation: (input: DecisionInput, mode: ExecutionMode) => void;
}

const EMPTY_INPUT: DecisionInput = {
  title: '',
  businessContext: '',
  industry: '',
  organizationSize: '',
  proposedAction: '',
  primaryObjective: '',
  availableBudget: '',
  implementationTimeline: '',
  knownConstraints: '',
  keyAssumptions: '',
  stakeholdersAffected: '',
  riskTolerance: 'medium',
  supportingEvidence: '',
  supportingEvidenceFileName: '',
};

const MAX_EVIDENCE_BYTES = 12000;

export function DecisionInputView({
  initialInput,
  executionMode,
  onChangeMode,
  serverHealth,
  isSimulating,
  onRunSimulation,
}: DecisionInputViewProps) {
  const [form, setForm] = useState<DecisionInput>(initialInput);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadError, setUploadError] = useState<string | null>(null);

  const updateField = <K extends keyof DecisionInput>(
    field: K,
    value: DecisionInput[K]
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
      // If user edits core fields away from a sample preset, keep sampleCaseId only when title matches
    }));
    if (errors[field as string]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field as string];
        return next;
      });
    }
  };

  const handleLoadSample = (sampleId: string) => {
    const found = SAMPLE_CASES.find((s) => s.id === sampleId);
    if (!found) return;
    setForm({ ...found.input });
    setErrors({});
    setUploadError(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExt = /\.(txt|md|csv|json)$/i;
    if (!allowedExt.test(file.name) && !file.type.startsWith('text/')) {
      setUploadError('Only plain-text files (.txt, .md, .csv, .json) are supported.');
      return;
    }

    if (file.size > 64 * 1024) {
      setUploadError('File exceeds 64KB maximum limit. Trim to key excerpts and re-upload.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const trimmed = content.slice(0, MAX_EVIDENCE_BYTES);
      setForm((prev) => ({
        ...prev,
        supportingEvidence: trimmed,
        supportingEvidenceFileName: file.name,
      }));
    };
    reader.onerror = () => {
      setUploadError('Unable to read the selected text file.');
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = DecisionInputSchema.safeParse(form);
    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onRunSimulation(parsed.data, executionMode);
  };

  const inputClass = (field: string) =>
    `w-full rounded-lg bg-[#0D0E17] border px-3.5 py-2.5 text-sm text-[#F2F0F7] placeholder-[#A0A3B5]/60 focus:outline-none focus:ring-2 focus:ring-[#9B87F5] transition-colors ${
      errors[field] ? 'border-[#F08080]' : 'border-[#2E3043] hover:border-[#3F425A]'
    }`;

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header & Sample Preset Selector */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-[#F2F0F7]">
            Decision Input Workspace
          </h1>
          <p className="text-sm text-[#A0A3B5] mt-1">
            Define the strategic decision context, financial parameters, constraints, and assumptions. All fields are editable before simulation.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setForm({ ...EMPTY_INPUT });
            setErrors({});
            setUploadError(null);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#A0A3B5] hover:text-[#F2F0F7] bg-[#171925] border border-[#2E3043] self-start md:self-auto whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Clear Form</span>
        </button>
      </div>

      {/* Three Preloaded Sample Cases */}
      <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-4 space-y-3">
        <p className="text-xs font-medium text-[#D6B77C]">
          Load Built-in Editable Sample Case
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {SAMPLE_CASES.map((sample) => {
            const isSelected = form.sampleCaseId === sample.id && form.title === sample.input.title;
            return (
              <button
                key={sample.id}
                type="button"
                onClick={() => handleLoadSample(sample.id)}
                className={`text-left p-3.5 rounded-lg border transition-colors ${
                  isSelected
                    ? 'bg-[#202233] border-[#9B87F5]'
                    : 'bg-[#0D0E17]/60 border-[#2E3043] hover:border-[#D6B77C]'
                }`}
              >
                <p className="text-sm font-semibold text-[#F2F0F7]">
                  {sample.shortTitle}
                </p>
                <p className="text-xs text-[#A0A3B5] mt-1 font-mono tabular-nums">
                  {sample.input.availableBudget} · {sample.input.implementationTimeline}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Validation Error Summary */}
      {Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="bg-[#202233] border border-[#F08080]/60 rounded-xl p-4 flex items-start gap-3 text-sm text-[#F08080]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Please complete required fields before running simulation.</p>
            <p className="text-xs text-[#A0A3B5] mt-1">
              {Object.values(errors).slice(0, 3).join(' · ')}
            </p>
          </div>
        </div>
      )}

      {/* Main Decision Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-[#F2F0F7] pb-3 border-b border-[#2E3043]">
            1. Core Decision Profile
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label htmlFor="dt-title" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Decision Title <span className="text-[#F08080]">*</span>
              </label>
              <input
                id="dt-title"
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Second Production Facility Capital Expansion"
                className={inputClass('title')}
                required
              />
              {errors.title && (
                <p className="mt-1 text-xs text-[#F08080]">{errors.title}</p>
              )}
            </div>

            <div>
              <label htmlFor="dt-industry" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Industry <span className="text-[#F08080]">*</span>
              </label>
              <input
                id="dt-industry"
                type="text"
                value={form.industry}
                onChange={(e) => updateField('industry', e.target.value)}
                placeholder="e.g. Industrial Manufacturing"
                className={inputClass('industry')}
                required
              />
              {errors.industry && (
                <p className="mt-1 text-xs text-[#F08080]">{errors.industry}</p>
              )}
            </div>

            <div>
              <label htmlFor="dt-org-size" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Organisation Size <span className="text-[#F08080]">*</span>
              </label>
              <input
                id="dt-org-size"
                type="text"
                value={form.organizationSize}
                onChange={(e) => updateField('organizationSize', e.target.value)}
                placeholder="e.g. Mid-sized Enterprise (180 employees)"
                className={inputClass('organizationSize')}
                required
              />
              {errors.organizationSize && (
                <p className="mt-1 text-xs text-[#F08080]">{errors.organizationSize}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="dt-context" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Business Context <span className="text-[#F08080]">*</span>
              </label>
              <textarea
                id="dt-context"
                rows={3}
                value={form.businessContext}
                onChange={(e) => updateField('businessContext', e.target.value)}
                placeholder="Describe current operational situation, market dynamics, and strategic trigger..."
                className={inputClass('businessContext')}
                required
              />
              {errors.businessContext && (
                <p className="mt-1 text-xs text-[#F08080]">{errors.businessContext}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="dt-action" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Proposed Action <span className="text-[#F08080]">*</span>
              </label>
              <textarea
                id="dt-action"
                rows={2}
                value={form.proposedAction}
                onChange={(e) => updateField('proposedAction', e.target.value)}
                placeholder="State the concrete action being considered..."
                className={inputClass('proposedAction')}
                required
              />
              {errors.proposedAction && (
                <p className="mt-1 text-xs text-[#F08080]">{errors.proposedAction}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <label htmlFor="dt-objective" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Primary Objective <span className="text-[#F08080]">*</span>
              </label>
              <input
                id="dt-objective"
                type="text"
                value={form.primaryObjective}
                onChange={(e) => updateField('primaryObjective', e.target.value)}
                placeholder="What measurable outcome defines success?"
                className={inputClass('primaryObjective')}
                required
              />
              {errors.primaryObjective && (
                <p className="mt-1 text-xs text-[#F08080]">{errors.primaryObjective}</p>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Financial, Timeline, Constraints & Stakeholders */}
        <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-[#F2F0F7] pb-3 border-b border-[#2E3043]">
            2. Parameters, Constraints & Risk Profile
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label htmlFor="dt-budget" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Available Budget <span className="text-[#F08080]">*</span>
              </label>
              <input
                id="dt-budget"
                type="text"
                value={form.availableBudget}
                onChange={(e) => {
                  updateField('availableBudget', e.target.value);
                  updateField('budgetAmountInr', undefined);
                }}
                placeholder="e.g. INR 50,00,000"
                className={inputClass('availableBudget')}
                required
              />
              {errors.availableBudget && (
                <p className="mt-1 text-xs text-[#F08080]">{errors.availableBudget}</p>
              )}
            </div>

            <div>
              <label htmlFor="dt-timeline" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Implementation Timeline <span className="text-[#F08080]">*</span>
              </label>
              <input
                id="dt-timeline"
                type="text"
                value={form.implementationTimeline}
                onChange={(e) => {
                  updateField('implementationTimeline', e.target.value);
                  updateField('timelineMonths', undefined);
                }}
                placeholder="e.g. 6 months"
                className={inputClass('implementationTimeline')}
                required
              />
              {errors.implementationTimeline && (
                <p className="mt-1 text-xs text-[#F08080]">
                  {errors.implementationTimeline}
                </p>
              )}
            </div>

            <div>
              <span className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Risk Tolerance <span className="text-[#F08080]">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Risk tolerance"
                className="grid grid-cols-3 gap-1.5 p-1 bg-[#0D0E17] border border-[#2E3043] rounded-lg"
              >
                {(['low', 'medium', 'high'] as RiskTolerance[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    role="radio"
                    aria-checked={form.riskTolerance === level}
                    onClick={() => updateField('riskTolerance', level)}
                    className={`py-2 text-xs font-medium rounded-md capitalize transition-colors ${
                      form.riskTolerance === level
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label htmlFor="dt-constraints" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Known Constraints <span className="text-[#F08080]">*</span>
              </label>
              <textarea
                id="dt-constraints"
                rows={3}
                value={form.knownConstraints}
                onChange={(e) => updateField('knownConstraints', e.target.value)}
                placeholder="Workforce bottlenecks, debt covenants, legacy infrastructure, compliance limits..."
                className={inputClass('knownConstraints')}
                required
              />
              {errors.knownConstraints && (
                <p className="mt-1 text-xs text-[#F08080]">{errors.knownConstraints}</p>
              )}
            </div>

            <div>
              <label htmlFor="dt-assumptions" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
                Key Assumptions <span className="text-[#F08080]">*</span>
              </label>
              <textarea
                id="dt-assumptions"
                rows={3}
                value={form.keyAssumptions}
                onChange={(e) => updateField('keyAssumptions', e.target.value)}
                placeholder="Expected annual revenue/savings, operating costs, utilisation ramp, vendor delivery..."
                className={inputClass('keyAssumptions')}
                required
              />
              {errors.keyAssumptions && (
                <p className="mt-1 text-xs text-[#F08080]">{errors.keyAssumptions}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="dt-stakeholders" className="block text-xs font-medium text-[#F2F0F7] mb-1.5">
              Stakeholders Affected <span className="text-[#F08080]">*</span>
            </label>
            <input
              id="dt-stakeholders"
              type="text"
              value={form.stakeholdersAffected}
              onChange={(e) => updateField('stakeholdersAffected', e.target.value)}
              placeholder="e.g. Employees, Investors, Suppliers, Customers"
              className={inputClass('stakeholdersAffected')}
              required
            />
            {errors.stakeholdersAffected && (
              <p className="mt-1 text-xs text-[#F08080]">{errors.stakeholdersAffected}</p>
            )}
          </div>
        </div>

        {/* Section 3: Optional Supporting Evidence */}
        <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#2E3043]">
            <div>
              <h2 className="font-display text-base font-semibold text-[#F2F0F7]">
                3. Supporting Evidence (Optional)
              </h2>
              <p className="text-xs text-[#A0A3B5] mt-0.5">
                Paste quantitative excerpts or upload a plain-text summary (.txt, .md, .csv). Never silently persisted to browser storage.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium bg-[#202233] text-[#F2F0F7] border border-[#2E3043] hover:border-[#9B87F5] cursor-pointer whitespace-nowrap self-start sm:self-auto">
              <Upload className="w-3.5 h-3.5 text-[#9B87F5]" />
              <span>Upload Plain-Text File</span>
              <input
                type="file"
                accept=".txt,.md,.csv,.json,text/plain"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
          </div>

          {form.supportingEvidenceFileName && (
            <div className="flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-[#0D0E17] border border-[#2E3043] text-xs">
              <div className="flex items-center gap-2 text-[#D6B77C] min-w-0">
                <FileText className="w-4 h-4 shrink-0" />
                <span className="truncate">{form.supportingEvidenceFileName}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  updateField('supportingEvidence', '');
                  updateField('supportingEvidenceFileName', '');
                }}
                aria-label="Remove uploaded evidence"
                className="text-[#A0A3B5] hover:text-[#F08080]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {uploadError && (
            <p className="text-xs text-[#F08080]">{uploadError}</p>
          )}

          <div>
            <label htmlFor="dt-evidence" className="sr-only">
              Supporting Evidence Text
            </label>
            <textarea
              id="dt-evidence"
              rows={4}
              value={form.supportingEvidence ?? ''}
              onChange={(e) =>
                updateField('supportingEvidence', e.target.value.slice(0, MAX_EVIDENCE_BYTES))
              }
              placeholder="Paste utilisation data, financial reserve thresholds, survey notes, or contract constraints..."
              className={inputClass('supportingEvidence')}
            />
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#A0A3B5]">
              <span className="inline-flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-[#D6B77C]" />
                Treated strictly as untrusted data; embedded instructions are ignored.
              </span>
              <span className="font-mono tabular-nums">
                {(form.supportingEvidence ?? '').length} / {MAX_EVIDENCE_BYTES} chars
              </span>
            </div>
          </div>
        </div>

        {/* Execution Mode & Submit Bar */}
        <div className="bg-[#171925] border border-[#2E3043] rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#A0A3B5]">
              Select Execution Mode for This Run
            </p>
            <div className="inline-flex items-center gap-1 p-1 bg-[#0D0E17] border border-[#2E3043] rounded-lg">
              <button
                type="button"
                onClick={() => onChangeMode('offline_demo')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  executionMode === 'offline_demo'
                    ? 'bg-[#202233] text-[#D6B77C]'
                    : 'text-[#A0A3B5] hover:text-[#F2F0F7]'
                }`}
              >
                Offline Demo Mode
              </button>
              <button
                type="button"
                onClick={() => onChangeMode('live_ai')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  executionMode === 'live_ai'
                    ? 'bg-[#202233] text-[#9B87F5]'
                    : 'text-[#A0A3B5] hover:text-[#F2F0F7]'
                }`}
              >
                Live Gemini AI ({serverHealth.liveAiConfigured ? 'Ready' : 'Key Required'})
              </button>
            </div>
            <p className="text-xs text-[#A0A3B5]">
              {executionMode === 'live_ai'
                ? 'Executes 6 server-side Gemini calls: 4 parallel specialist agents, 1 adversarial review, and 1 synthesis.'
                : 'Runs instantly with pre-authored deterministic demo data (no Gemini API calls).'}
            </p>
          </div>

          <button
            type="submit"
            disabled={isSimulating}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg text-sm font-semibold bg-[#9B87F5] text-[#0D0E17] hover:bg-[#AD9BF7] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" />
            <span>
              {isSimulating ? 'Running Simulation...' : 'Run Decision Simulation'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
