import { useEffect, useMemo, useState } from 'react';
import { HACKATHON_STEPS, type OsPlatform } from './data/hackathonGuide';
import { calculateProgress } from './utils/serverpodGenerator';
import { SetupGuideView } from './components/SetupGuideView';
import { ModelStudioView } from './components/ModelStudioView';
import { ProjectMapView } from './components/ProjectMapView';
import { DeployCloudView } from './components/DeployCloudView';

type AppView = 'guide' | 'studio' | 'map' | 'deploy';

interface PersistedState {
  projectName: string;
  os: OsPlatform;
  cloudUrl: string;
  activeStepId: string;
  activeView: AppView;
  checkedIds: Record<string, boolean>;
}

const STORAGE_KEY = 'hackfusion-serverpod-launchpad-v1';

const DEFAULT_STATE: PersistedState = {
  projectName: 'my_app',
  os: 'macos-linux',
  cloudUrl: 'https://my-app.serverpod.space/',
  activeStepId: 'step-1',
  activeView: 'guide',
  checkedIds: {},
};

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      projectName:
        typeof parsed.projectName === 'string' && parsed.projectName
          ? parsed.projectName
          : DEFAULT_STATE.projectName,
      os: parsed.os === 'windows' ? 'windows' : 'macos-linux',
      cloudUrl:
        typeof parsed.cloudUrl === 'string' && parsed.cloudUrl
          ? parsed.cloudUrl
          : DEFAULT_STATE.cloudUrl,
      activeStepId:
        typeof parsed.activeStepId === 'string' &&
        HACKATHON_STEPS.some((s) => s.id === parsed.activeStepId)
          ? parsed.activeStepId
          : DEFAULT_STATE.activeStepId,
      activeView:
        parsed.activeView === 'studio' ||
        parsed.activeView === 'map' ||
        parsed.activeView === 'deploy'
          ? parsed.activeView
          : 'guide',
      checkedIds:
        parsed.checkedIds && typeof parsed.checkedIds === 'object'
          ? parsed.checkedIds
          : {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const progress = useMemo(
    () => calculateProgress(HACKATHON_STEPS, state.checkedIds),
    [state.checkedIds],
  );

  function toggleCheck(itemId: string) {
    setState((prev) => ({
      ...prev,
      checkedIds: {
        ...prev.checkedIds,
        [itemId]: !prev.checkedIds[itemId],
      },
    }));
  }

  function resetProgress() {
    setState((prev) => ({
      ...prev,
      checkedIds: {},
      activeStepId: 'step-1',
    }));
  }

  const navItems: { id: AppView; label: string }[] = [
    { id: 'guide', label: 'Setup Guide' },
    { id: 'studio', label: 'Model Studio' },
    { id: 'map', label: 'Project Map' },
    { id: 'deploy', label: 'Deploy Cloud' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Wordmark */}
          <button
            type="button"
            onClick={() => setState((prev) => ({ ...prev, activeView: 'guide' }))}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Hackfusion Launchpad
          </button>

          {/* Zone 2: 4 Single-line Nav Links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-6"
          >
            {navItems.map((item) => {
              const active = state.activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setState((prev) => ({ ...prev, activeView: item.id }))
                  }
                  aria-current={active ? 'page' : undefined}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-sky-700 border-sky-700'
                      : 'text-slate-600 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            <a
              href="http://serverpod.dev/to/hackfusion-console"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0"
            >
              Open Cloud Console
            </a>
          </div>
        </div>

        {/* Mobile Secondary Nav Row */}
        <nav
          aria-label="Mobile sections"
          className="md:hidden border-t border-slate-200 px-4 py-2 flex items-center gap-4 overflow-x-auto"
        >
          {navItems.map((item) => {
            const active = state.activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  setState((prev) => ({ ...prev, activeView: item.id }))
                }
                aria-current={active ? 'page' : undefined}
                className={`py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'text-sky-700 border-sky-700'
                    : 'text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {state.activeView === 'guide' && (
          <SetupGuideView
            projectName={state.projectName}
            onProjectNameChange={(projectName) =>
              setState((prev) => ({ ...prev, projectName }))
            }
            os={state.os}
            onOsChange={(os) => setState((prev) => ({ ...prev, os }))}
            activeStepId={state.activeStepId}
            onSelectStep={(activeStepId) =>
              setState((prev) => ({ ...prev, activeStepId }))
            }
            checkedIds={state.checkedIds}
            onToggleCheck={toggleCheck}
            onResetProgress={resetProgress}
            progress={progress}
            onOpenModelStudio={() =>
              setState((prev) => ({ ...prev, activeView: 'studio' }))
            }
            onOpenDeployCloud={() =>
              setState((prev) => ({ ...prev, activeView: 'deploy' }))
            }
          />
        )}

        {state.activeView === 'studio' && (
          <ModelStudioView
            projectName={state.projectName}
            cloudUrl={state.cloudUrl}
          />
        )}

        {state.activeView === 'map' && (
          <ProjectMapView projectName={state.projectName} />
        )}

        {state.activeView === 'deploy' && (
          <DeployCloudView
            projectName={state.projectName}
            cloudUrl={state.cloudUrl}
            onCloudUrlChange={(cloudUrl) =>
              setState((prev) => ({ ...prev, cloudUrl }))
            }
            checkedIds={state.checkedIds}
            onToggleCheck={toggleCheck}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <span>Serverpod + Flutter Hackathon Launchpad · Commit to GitHub regularly.</span>
          <div className="flex items-center gap-4">
            <a
              href="http://serverpod.dev/to/hackfusion-quickstart"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 hover:underline"
            >
              Quickstart
            </a>
            <a
              href="http://serverpod.dev/to/hackfusion-console"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 hover:underline"
            >
              Serverpod Cloud
            </a>
            <a
              href="https://docs.flutter.dev/get-started/install"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 hover:underline"
            >
              Flutter Docs
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
