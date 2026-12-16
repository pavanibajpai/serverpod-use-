import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  generateEndpointDart,
  generateFlutterCallDart,
  generateSpyYaml,
  toSnakeCase,
  validateFieldName,
  type SpyFieldType,
  type SpyModelSpec,
} from '../utils/serverpodGenerator';
import { CodeBlock } from './CodeBlock';

interface ModelStudioViewProps {
  projectName: string;
  cloudUrl: string;
}

interface ModelPreset {
  id: string;
  label: string;
  spec: SpyModelSpec;
  endpointName: string;
  methodName: string;
}

const PRESETS: ModelPreset[] = [
  {
    id: 'task',
    label: 'Task Tracker',
    endpointName: 'task',
    methodName: 'createTask',
    spec: {
      className: 'TaskItem',
      tableName: 'task_item',
      persistInDb: true,
      fields: [
        { id: 'f1', name: 'title', type: 'String', optional: false },
        { id: 'f2', name: 'completed', type: 'bool', optional: false },
        { id: 'f3', name: 'dueDate', type: 'DateTime', optional: true },
      ],
    },
  },
  {
    id: 'poll',
    label: 'Live Team Poll',
    endpointName: 'poll',
    methodName: 'submitVote',
    spec: {
      className: 'PollOption',
      tableName: 'poll_option',
      persistInDb: true,
      fields: [
        { id: 'p1', name: 'prompt', type: 'String', optional: false },
        { id: 'p2', name: 'votes', type: 'int', optional: false },
      ],
    },
  },
  {
    id: 'checkin',
    label: 'Event Check-in',
    endpointName: 'checkin',
    methodName: 'registerAttendee',
    spec: {
      className: 'Attendee',
      tableName: 'attendee',
      persistInDb: true,
      fields: [
        { id: 'c1', name: 'fullName', type: 'String', optional: false },
        { id: 'c2', name: 'teamCode', type: 'String', optional: false },
        { id: 'c3', name: 'checkedInAt', type: 'DateTime', optional: false },
      ],
    },
  },
];

const FIELD_TYPES: SpyFieldType[] = ['String', 'int', 'double', 'bool', 'DateTime'];

export function ModelStudioView({ projectName, cloudUrl }: ModelStudioViewProps) {
  const [activePresetId, setActivePresetId] = useState<string>('task');
  const [spec, setSpec] = useState<SpyModelSpec>(PRESETS[0].spec);
  const [endpointName, setEndpointName] = useState(PRESETS[0].endpointName);
  const [methodName, setMethodName] = useState(PRESETS[0].methodName);

  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldType, setNewFieldType] = useState<SpyFieldType>('String');
  const [newFieldOptional, setNewFieldOptional] = useState(false);
  const [fieldError, setFieldError] = useState<string | undefined>(undefined);

  function applyPreset(preset: ModelPreset) {
    setActivePresetId(preset.id);
    setSpec(preset.spec);
    setEndpointName(preset.endpointName);
    setMethodName(preset.methodName);
    setFieldError(undefined);
  }

  function handleAddField(e: React.FormEvent) {
    e.preventDefault();
    const check = validateFieldName(newFieldName);
    if (!check.valid) {
      setFieldError(check.error);
      return;
    }
    const trimmed = newFieldName.trim();
    if (spec.fields.some((f) => f.name.toLowerCase() === trimmed.toLowerCase())) {
      setFieldError(`Field "${trimmed}" already exists in ${spec.className}.`);
      return;
    }

    setFieldError(undefined);
    setSpec((prev) => ({
      ...prev,
      fields: [
        ...prev.fields,
        {
          id: `f-${Date.now()}`,
          name: trimmed,
          type: newFieldType,
          optional: newFieldOptional,
        },
      ],
    }));
    setNewFieldName('');
    setNewFieldOptional(false);
  }

  function handleRemoveField(id: string) {
    setSpec((prev) => ({
      ...prev,
      fields: prev.fields.filter((f) => f.id !== id),
    }));
  }

  const modelFileSlug = toSnakeCase(spec.className) || 'item';
  const endpointFileSlug = toSnakeCase(endpointName) || 'item';

  const spyYaml = generateSpyYaml(spec);
  const endpointDart = generateEndpointDart(spec, endpointName, methodName);
  const flutterDart = generateFlutterCallDart(
    projectName,
    spec,
    endpointName,
    methodName,
    cloudUrl,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-sky-700 font-semibold">
            Step 05 Workbench · {projectName}_server
          </p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
            Model & Endpoint Studio
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Design your <span className="font-mono">.spy.yaml</span> data model and Dart endpoint, then run{' '}
            <span className="font-mono">serverpod generate</span> to call it from Flutter with full type safety.
          </p>
        </div>

        {/* Presets */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                activePresetId === preset.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[380px_minmax(0,1fr)] gap-6 items-start">
        {/* Left: Schema & Endpoint Controls */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-6">
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900">
              1. Model Definition
            </h2>

            <div className="space-y-1.5">
              <label htmlFor="model-class-name" className="block text-xs font-medium text-slate-700">
                Dart Class Name
              </label>
              <input
                id="model-class-name"
                type="text"
                value={spec.className}
                onChange={(e) =>
                  setSpec((prev) => ({
                    ...prev,
                    className: e.target.value,
                    tableName: toSnakeCase(e.target.value) || prev.tableName,
                  }))
                }
                className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <label htmlFor="persist-db-toggle" className="text-sm font-medium text-slate-800 cursor-pointer">
                Persist in PostgreSQL table
              </label>
              <input
                id="persist-db-toggle"
                type="checkbox"
                checked={spec.persistInDb}
                onChange={(e) =>
                  setSpec((prev) => ({ ...prev, persistInDb: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-600 cursor-pointer"
              />
            </div>

            {spec.persistInDb && (
              <div className="space-y-1.5">
                <label htmlFor="model-table-name" className="block text-xs font-medium text-slate-700">
                  PostgreSQL Table Name
                </label>
                <input
                  id="model-table-name"
                  type="text"
                  value={spec.tableName}
                  onChange={(e) =>
                    setSpec((prev) => ({ ...prev, tableName: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                />
              </div>
            )}
          </div>

          {/* Fields List */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Fields</h3>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {spec.fields.length} defined
              </span>
            </div>

            {spec.fields.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">
                No fields yet. Add at least one field below to generate a valid model.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {spec.fields.map((field) => (
                  <li
                    key={field.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                  >
                    <div className="flex items-center gap-2 min-w-0 font-mono text-xs">
                      <span className="font-medium text-slate-900 truncate">
                        {field.name}
                      </span>
                      <span aria-hidden="true" className="text-slate-400">
                        :
                      </span>
                      <span className="text-sky-700">
                        {field.type}
                        {field.optional ? '?' : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveField(field.id)}
                      aria-label={`Remove field ${field.name}`}
                      className="p-1 text-slate-400 hover:text-rose-700 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {/* Add Field Form */}
            <form onSubmit={handleAddField} className="space-y-2.5 pt-2">
              <div className="grid grid-cols-[1fr_110px] gap-2">
                <div>
                  <label htmlFor="new-field-name" className="sr-only">
                    New field name
                  </label>
                  <input
                    id="new-field-name"
                    type="text"
                    value={newFieldName}
                    onChange={(e) => {
                      setNewFieldName(e.target.value);
                      if (fieldError) setFieldError(undefined);
                    }}
                    placeholder="priority"
                    className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                  />
                </div>
                <div>
                  <label htmlFor="new-field-type" className="sr-only">
                    Field type
                  </label>
                  <select
                    id="new-field-type"
                    value={newFieldType}
                    onChange={(e) => setNewFieldType(e.target.value as SpyFieldType)}
                    className="w-full px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                  >
                    {FIELD_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {fieldError && (
                <p role="alert" className="text-xs text-rose-700">
                  {fieldError}
                </p>
              )}

              <div className="flex items-center justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newFieldOptional}
                    onChange={(e) => setNewFieldOptional(e.target.checked)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-sky-600 focus:ring-sky-600"
                  />
                  <span>Nullable (?)</span>
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Field</span>
                </button>
              </div>
            </form>
          </div>

          {/* Endpoint Settings */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              2. Endpoint Signature
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="endpoint-name" className="block text-xs font-medium text-slate-700">
                  Endpoint Name
                </label>
                <input
                  id="endpoint-name"
                  type="text"
                  value={endpointName}
                  onChange={(e) => setEndpointName(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="method-name" className="block text-xs font-medium text-slate-700">
                  Method Name
                </label>
                <input
                  id="method-name"
                  type="text"
                  value={methodName}
                  onChange={(e) => setMethodName(e.target.value)}
                  className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Right: Generated Code Output */}
        <div className="space-y-5 min-w-0">
          <CodeBlock
            variant="code"
            label={`Model · ${projectName}_server/lib/src/models/${modelFileSlug}.spy.yaml`}
            code={spyYaml}
          />

          <CodeBlock
            variant="code"
            label={`Endpoint · ${projectName}_server/lib/src/endpoints/${endpointFileSlug}_endpoint.dart`}
            code={endpointDart}
          />

          <CodeBlock
            label="Regenerate Typed Client & Protocol"
            workingDir={`${projectName}_server`}
            code={
              spec.persistInDb
                ? 'serverpod generate && serverpod create-migration'
                : 'serverpod generate'
            }
            note="Run serverpod generate every time you modify .spy.yaml models or endpoint method signatures."
          />

          <CodeBlock
            variant="code"
            label={`Flutter Client Call · ${projectName}_flutter/lib/main.dart`}
            code={flutterDart}
          />
        </div>
      </div>
    </div>
  );
}
