import { useMemo, useState } from 'react';
import { FileCode, Folder } from 'lucide-react';
import { buildMonorepoTree, type RepoNode } from '../data/hackathonGuide';
import { CodeBlock } from './CodeBlock';

interface ProjectMapViewProps {
  projectName: string;
}

function flattenNodes(nodes: RepoNode[]): RepoNode[] {
  const result: RepoNode[] = [];
  for (const node of nodes) {
    result.push(node);
    if (node.children) {
      result.push(...flattenNodes(node.children));
    }
  }
  return result;
}

export function ProjectMapView({ projectName }: ProjectMapViewProps) {
  const tree = useMemo(() => buildMonorepoTree(projectName), [projectName]);
  const allNodes = useMemo(() => flattenNodes(tree), [tree]);
  const [selectedId, setSelectedId] = useState<string>('server-root');

  const selectedNode =
    allNodes.find((n) => n.id === selectedId) ?? allNodes[0];

  return (
    <div className="space-y-6">
      <div className="space-y-1.5 border-b border-slate-200 pb-6">
        <p className="text-xs font-mono text-sky-700 font-semibold">
          Step 03 & 05 Architecture · serverpod create {projectName}
        </p>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
          Workspace Package Map
        </h1>
        <p className="text-sm text-slate-600 max-w-2xl">
          Inspect how <span className="font-mono">{projectName}_server</span>,{' '}
          <span className="font-mono">{projectName}_client</span>, and{' '}
          <span className="font-mono">{projectName}_flutter</span> work together so you know exactly where to add models, endpoints, and UI code.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start">
        {/* Interactive Tree */}
        <nav
          aria-label="Monorepo packages and directories"
          className="bg-white border border-slate-200 rounded-xl p-4 space-y-3"
        >
          {tree.map((rootNode) => (
            <div key={rootNode.id} className="space-y-1">
              <button
                type="button"
                onClick={() => setSelectedId(rootNode.id)}
                aria-current={selectedNode.id === rootNode.id ? 'true' : undefined}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                  selectedNode.id === rootNode.id
                    ? 'bg-sky-50 text-sky-900 font-semibold'
                    : 'text-slate-900 hover:bg-slate-50 font-medium'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0 font-mono text-sm">
                  <Folder className="w-4 h-4 text-sky-700 shrink-0" aria-hidden="true" />
                  <span className="truncate">{rootNode.path}</span>
                </span>
                <span className="text-xs text-slate-500 shrink-0">
                  {rootNode.ownership}
                </span>
              </button>

              {rootNode.children && (
                <div className="pl-5 space-y-0.5">
                  {rootNode.children.map((child) => {
                    const isSelected = selectedNode.id === child.id;
                    return (
                      <button
                        key={child.id}
                        type="button"
                        onClick={() => setSelectedId(child.id)}
                        aria-current={isSelected ? 'true' : undefined}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-md text-left transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-sky-50 text-sky-900 font-medium'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0 font-mono text-xs">
                          {child.kind === 'folder' ? (
                            <Folder className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          ) : (
                            <FileCode className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          )}
                          <span className="truncate">{child.path}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Node Inspector */}
        <section
          aria-live="polite"
          className="bg-white border border-slate-200 rounded-xl p-6 space-y-6"
        >
          <div className="space-y-2 border-b border-slate-200 pb-5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span>{selectedNode.kind === 'folder' ? 'Directory' : 'File pattern'}</span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  selectedNode.ownership === 'Auto-generated'
                    ? 'text-amber-700 font-medium'
                    : 'text-slate-700 font-medium'
                }
              >
                {selectedNode.ownership}
              </span>
            </div>
            <h2 className="text-xl font-mono font-semibold text-slate-900 break-all">
              {selectedNode.path}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {selectedNode.summary}
            </p>
          </div>

          {selectedNode.ownership === 'Auto-generated' && (
            <div className="border border-amber-200 bg-amber-50/70 rounded-lg p-4 text-xs text-amber-900 leading-relaxed">
              Never hand-edit files inside <span className="font-mono">{selectedNode.path}</span>. Update your{' '}
              <span className="font-mono">.spy.yaml</span> models or endpoints in{' '}
              <span className="font-mono">{projectName}_server</span> and regenerate instead.
            </div>
          )}

          {selectedNode.workflowCommand && (
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Primary Workflow Command
              </h3>
              <CodeBlock
                label="Run in terminal"
                code={selectedNode.workflowCommand}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
