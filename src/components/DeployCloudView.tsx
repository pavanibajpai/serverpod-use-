import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { HACKATHON_STEPS } from '../data/hackathonGuide';
import { interpolateCommand, validateCloudUrl } from '../utils/serverpodGenerator';
import { CodeBlock } from './CodeBlock';

interface DeployCloudViewProps {
  projectName: string;
  cloudUrl: string;
  onCloudUrlChange: (url: string) => void;
  checkedIds: Record<string, boolean>;
  onToggleCheck: (itemId: string) => void;
}

export function DeployCloudView({
  projectName,
  cloudUrl,
  onCloudUrlChange,
  checkedIds,
  onToggleCheck,
}: DeployCloudViewProps) {
  const [draftUrl, setDraftUrl] = useState(cloudUrl);
  const [urlError, setUrlError] = useState<string | undefined>(undefined);

  const deployStep = HACKATHON_STEPS.find((s) => s.id === 'step-6')!;
  const validated = validateCloudUrl(cloudUrl);
  const effectiveUrl = validated.valid
    ? validated.normalized
    : `https://${projectName}.serverpod.space/`;

  function handleUrlChange(value: string) {
    setDraftUrl(value);
    const check = validateCloudUrl(value);
    if (check.valid) {
      setUrlError(undefined);
      onCloudUrlChange(check.normalized);
    } else {
      setUrlError(check.error);
    }
  }

  const flutterConfigSnippet = `import 'package:${projectName}_client/${projectName}_client.dart';
import 'package:serverpod_flutter/serverpod_flutter.dart';

// Replace localhost with your Serverpod Cloud URL before submitting:
final client = Client('${effectiveUrl}')
  ..connectivityMonitor = FlutterConnectivityMonitor();
`;

  const deployCompleted = deployStep.checklist.filter((c) => checkedIds[c.id]).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-sky-700 font-semibold">
            Step 06 · Production Launch & Submission
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Deploy on Serverpod Cloud
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Claim your 30-day free Hackfusion trial, deploy your backend, point your Flutter app to the live server URL, and verify every flow before submitting.
          </p>
        </div>

        <a
          href="http://serverpod.dev/to/hackfusion-console"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-sky-700 rounded-lg hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <span>Sign Up Free (30-Day Trial)</span>
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left: Cloud URL Configurator + Checklist */}
        <div className="space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              1. Configure Deployed Server URL
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              After creating your project in the Serverpod Cloud console and deploying{' '}
              <span className="font-mono">{projectName}_server</span>, paste your deployed server URL below to generate the exact Flutter client setup.
            </p>

            <div className="space-y-1.5">
              <label
                htmlFor="cloud-url-input"
                className="block text-xs font-medium text-slate-700"
              >
                Deployed Serverpod Cloud URL
              </label>
              <input
                id="cloud-url-input"
                type="url"
                value={draftUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder={`https://${projectName}.serverpod.space/`}
                aria-invalid={Boolean(urlError)}
                aria-describedby={urlError ? 'cloud-url-error' : 'cloud-url-hint'}
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
              />
              {urlError ? (
                <p id="cloud-url-error" className="text-xs text-rose-700">
                  {urlError}
                </p>
              ) : (
                <p id="cloud-url-hint" className="text-xs text-slate-500">
                  Normalized URL: <span className="font-mono">{effectiveUrl}</span>
                </p>
              )}
            </div>
          </section>

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                2. Pre-Submission Checklist
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-600">
                {deployCompleted}/{deployStep.checklist.length} ready
              </span>
            </div>

            <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {deployStep.checklist.map((item) => {
                const isChecked = Boolean(checkedIds[item.id]);
                return (
                  <li key={item.id} className="p-3.5 hover:bg-slate-50/70 transition-colors">
                    <label
                      htmlFor={`deploy-check-${item.id}`}
                      className="flex items-start gap-3 cursor-pointer"
                    >
                      <input
                        id={`deploy-check-${item.id}`}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleCheck(item.id)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-600 cursor-pointer"
                      />
                      <div className="space-y-0.5">
                        <div
                          className={`text-sm font-medium ${
                            isChecked ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          {interpolateCommand(item.label, projectName)}
                        </div>
                        <p className="text-xs text-slate-600">
                          {interpolateCommand(item.detail, projectName)}
                        </p>
                      </div>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* Right: Generated Flutter Snippet & Links */}
        <div className="space-y-6">
          <CodeBlock
            variant="code"
            label={`Flutter Cloud Client · ${projectName}_flutter/lib/main.dart`}
            code={flutterConfigSnippet}
            note="Rebuild and test your Flutter app against this live URL before submitting your hackathon entry."
          />

          <CodeBlock
            label="Verify live Flutter build"
            workingDir={`${projectName}_flutter`}
            code="flutter run"
          />

          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">
              Deployment References
            </h2>
            <div className="space-y-2.5 text-sm">
              <a
                href="http://serverpod.dev/to/hackfusion-console"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 text-sky-700 hover:text-sky-800 hover:underline"
              >
                <span>Serverpod Cloud Console (30-day free trial)</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
              <a
                href="http://serverpod.dev/to/hackfusion-quickstart"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 text-sky-700 hover:text-sky-800 hover:underline"
              >
                <span>Serverpod Official Quickstart</span>
                <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
