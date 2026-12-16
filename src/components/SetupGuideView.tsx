import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import {
  HACKATHON_STEPS,
  IMPORTANT_LINKS,
  type GuideStep,
  type OsPlatform,
} from '../data/hackathonGuide';
import {
  getDartGlobalBinPathHint,
  interpolateCommand,
  validateProjectName,
  type ProgressStats,
} from '../utils/serverpodGenerator';
import { CodeBlock } from './CodeBlock';

interface SetupGuideViewProps {
  projectName: string;
  onProjectNameChange: (nextName: string) => void;
  os: OsPlatform;
  onOsChange: (nextOs: OsPlatform) => void;
  activeStepId: string;
  onSelectStep: (stepId: string) => void;
  checkedIds: Record<string, boolean>;
  onToggleCheck: (itemId: string) => void;
  onResetProgress: () => void;
  progress: ProgressStats;
  onOpenModelStudio: () => void;
  onOpenDeployCloud: () => void;
}

export function SetupGuideView({
  projectName,
  onProjectNameChange,
  os,
  onOsChange,
  activeStepId,
  onSelectStep,
  checkedIds,
  onToggleCheck,
  onResetProgress,
  progress,
  onOpenModelStudio,
  onOpenDeployCloud,
}: SetupGuideViewProps) {
  const [draftName, setDraftName] = useState(projectName);
  const [nameError, setNameError] = useState<string | undefined>(undefined);

  const activeIndex = Math.max(
    0,
    HACKATHON_STEPS.findIndex((s) => s.id === activeStepId),
  );
  const activeStep: GuideStep = HACKATHON_STEPS[activeIndex] ?? HACKATHON_STEPS[0];
  const stepStats = progress.perStep[activeStep.id] ?? {
    completed: 0,
    total: activeStep.checklist.length,
  };
  const pathHint = getDartGlobalBinPathHint(os);

  function handleNameInput(value: string) {
    setDraftName(value);
    const check = validateProjectName(value);
    if (check.valid) {
      setNameError(undefined);
      onProjectNameChange(value.trim());
    } else {
      setNameError(check.error);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)] gap-8 items-start">
      {/* Left Sidebar: Configurator & Step Navigator */}
      <aside className="bg-white border border-slate-200 rounded-xl p-5 space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">Workspace Setup</h2>
            <span className="text-xs font-mono tabular-nums text-slate-600">
              {progress.completed}/{progress.total} done
            </span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-sky-600 transition-all duration-200"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
              <span>Overall progress</span>
              <span>{progress.percentage}%</span>
            </div>
          </div>

          {/* Project Name Configurator */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <label
              htmlFor="project-name-input"
              className="block text-xs font-medium text-slate-700"
            >
              Project Name (snake_case)
            </label>
            <input
              id="project-name-input"
              type="text"
              value={draftName}
              onChange={(e) => handleNameInput(e.target.value)}
              placeholder="my_app"
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? 'project-name-error' : 'project-name-hint'}
              className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
            />
            {nameError ? (
              <p id="project-name-error" className="text-xs text-rose-700">
                {nameError}
              </p>
            ) : (
              <p id="project-name-hint" className="text-xs text-slate-500">
                Updates all CLI commands and <span className="font-mono">{projectName}_*</span> folders.
              </p>
            )}
          </div>

          {/* OS Toggle */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              Terminal Environment
            </span>
            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => onOsChange('macos-linux')}
                aria-pressed={os === 'macos-linux'}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  os === 'macos-linux'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                macOS / Linux
              </button>
              <button
                type="button"
                onClick={() => onOsChange('windows')}
                aria-pressed={os === 'windows'}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  os === 'windows'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Windows
              </button>
            </div>
          </div>
        </div>

        {/* 6-Step Nav */}
        <nav aria-label="Setup steps" className="pt-4 border-t border-slate-200 space-y-1">
          {HACKATHON_STEPS.map((step) => {
            const counts = progress.perStep[step.id] ?? {
              completed: 0,
              total: step.checklist.length,
            };
            const isComplete = counts.completed === counts.total && counts.total > 0;
            const isActive = step.id === activeStep.id;

            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelectStep(step.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-sky-50 text-sky-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`font-mono text-xs tabular-nums shrink-0 ${
                      isActive ? 'text-sky-700' : 'text-slate-400'
                    }`}
                  >
                    {step.number}
                  </span>
                  <span className="text-sm truncate">{step.shortTitle}</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0 font-mono text-xs tabular-nums text-slate-500">
                  {isComplete && (
                    <CheckCircle2
                      className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                      aria-label="Completed"
                    />
                  )}
                  <span>
                    {counts.completed}/{counts.total}
                  </span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Checklist</span>
          </button>
          <span className="text-xs text-slate-400">Saved locally</span>
        </div>
      </aside>

      {/* Main Step Detail Viewport */}
      <div className="space-y-6 min-w-0">
        {/* Important Links Bar */}
        <section
          aria-label="Important hackathon links"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {IMPORTANT_LINKS.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white border border-slate-200 rounded-xl p-4 hover:border-sky-300 transition-colors flex flex-col justify-between gap-2"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-sm font-semibold text-slate-900 group-hover:text-sky-700 transition-colors">
                  {link.label}
                </span>
                <ExternalLink
                  className="w-4 h-4 text-slate-400 group-hover:text-sky-600 shrink-0"
                  aria-hidden="true"
                />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{link.note}</p>
            </a>
          ))}
        </section>

        {/* Active Step Card */}
        <section
          aria-labelledby="active-step-heading"
          className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 space-y-8"
        >
          {/* Step Header */}
          <div className="space-y-3 border-b border-slate-200 pb-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className="font-mono tabular-nums text-sky-700 font-semibold">
                  Step {activeStep.number} of 06
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {stepStats.completed} of {stepStats.total} verified
                </span>
              </div>

              {activeStep.id === 'step-5' && (
                <button
                  type="button"
                  onClick={onOpenModelStudio}
                  className="px-3 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Interactive Model Studio
                </button>
              )}
              {activeStep.id === 'step-6' && (
                <button
                  type="button"
                  onClick={onOpenDeployCloud}
                  className="px-3 py-1.5 text-xs font-medium text-sky-700 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Open Cloud URL Configurator
                </button>
              )}
            </div>

            <h1
              id="active-step-heading"
              className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900 text-balance"
            >
              {activeStep.number}. {activeStep.title}
            </h1>
            <p className="text-sm md:text-base text-slate-600 leading-relaxed max-w-3xl">
              {activeStep.summary}
            </p>
          </div>

          {/* Commands Section */}
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              Terminal Commands
            </h2>
            <div className="space-y-3">
              {activeStep.commands.map((cmd) => (
                <CodeBlock
                  key={cmd.id}
                  label={cmd.label}
                  code={interpolateCommand(cmd.command, projectName)}
                  workingDir={
                    cmd.workingDir
                      ? interpolateCommand(cmd.workingDir, projectName)
                      : undefined
                  }
                  note={
                    cmd.note
                      ? interpolateCommand(cmd.note, projectName)
                      : undefined
                  }
                />
              ))}
            </div>
          </div>

          {/* Step 3 Package Breakdown */}
          {activeStep.id === 'step-3' && (
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                Generated Workspace Folders
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border border-slate-200 rounded-lg p-4 space-y-1">
                  <div className="font-mono text-sm font-semibold text-slate-900">
                    {projectName}_server
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your backend written in Dart. Contains models, endpoints, and Docker Compose setup.
                  </p>
                </div>
                <div className="border border-slate-200 rounded-lg p-4 space-y-1">
                  <div className="font-mono text-sm font-semibold text-slate-900">
                    {projectName}_client
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Auto-generated client library. Rebuilt whenever you run serverpod generate.
                  </p>
                </div>
                <div className="border border-slate-200 rounded-lg p-4 space-y-1">
                  <div className="font-mono text-sm font-semibold text-slate-900">
                    {projectName}_flutter
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Your Flutter frontend app connected to your Serverpod backend.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Checklist Section */}
          <div className="space-y-4 pt-2 border-t border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Verification Checklist
            </h2>
            <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
              {activeStep.checklist.map((item) => {
                const isChecked = Boolean(checkedIds[item.id]);
                const labelText = interpolateCommand(item.label, projectName);
                const detailText = interpolateCommand(item.detail, projectName);

                return (
                  <li key={item.id} className="p-4 hover:bg-slate-50/70 transition-colors">
                    <label
                      htmlFor={`check-${item.id}`}
                      className="flex items-start gap-3.5 cursor-pointer"
                    >
                      <input
                        id={`check-${item.id}`}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleCheck(item.id)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-600 cursor-pointer"
                      />
                      <div className="space-y-0.5 min-w-0">
                        <div
                          className={`text-sm font-medium ${
                            isChecked ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {labelText}
                        </div>
                        <p className="text-xs text-slate-600">{detailText}</p>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Troubleshooting / PATH Tips */}
          {activeStep.troubleshooting && activeStep.troubleshooting.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <h2 className="text-base font-semibold text-slate-900">
                Common Fixes
              </h2>
              <div className="space-y-3">
                {activeStep.troubleshooting.map((tip) => (
                  <div
                    key={tip.symptom}
                    className="border border-slate-200 rounded-lg p-4 bg-slate-50 space-y-3"
                  >
                    <div className="space-y-1">
                      <h3 className="text-sm font-semibold text-slate-900">
                        {tip.symptom}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{tip.fix}</p>
                    </div>
                    {tip.commandByOs && (
                      <CodeBlock
                        label={
                          os === 'windows'
                            ? `Add ${pathHint.path} (PowerShell)`
                            : `Add ${pathHint.path} (Shell PATH)`
                        }
                        code={tip.commandByOs[os]}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step External Resources */}
          {activeStep.links && activeStep.links.length > 0 && (
            <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-4">
              {activeStep.links.map((link) => (
                <a
                  key={link.label}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 hover:text-sky-800 hover:underline"
                >
                  <span>{link.label}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ))}
            </div>
          )}

          {/* Step Footer Navigation */}
          <div className="pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={() => onSelectStep(HACKATHON_STEPS[activeIndex - 1].id)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous Step</span>
            </button>

            {activeIndex < HACKATHON_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => onSelectStep(HACKATHON_STEPS[activeIndex + 1].id)}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Next: {HACKATHON_STEPS[activeIndex + 1].shortTitle}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenDeployCloud}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Verify Cloud Readiness</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
