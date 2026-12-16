import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CodeBlockProps {
  label?: string;
  code: string;
  workingDir?: string;
  note?: string;
  variant?: 'terminal' | 'code';
}

export function CodeBlock({
  label,
  code,
  workingDir,
  note,
  variant = 'terminal',
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
      {(label || workingDir) && (
        <div className="flex items-center justify-between gap-4 px-3.5 py-2 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2 min-w-0 text-xs text-slate-600">
            {variant === 'terminal' && (
              <Terminal className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            )}
            {label && <span className="font-medium text-slate-800 truncate">{label}</span>}
            {label && workingDir && <span aria-hidden="true">·</span>}
            {workingDir && (
              <span className="font-mono text-slate-500 truncate">in {workingDir}</span>
            )}
          </div>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={label ? `Copy ${label}` : `Copy ${code}`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      )}

      <div className="relative bg-slate-900 text-slate-100 px-4 py-3 overflow-x-auto">
        {!label && !workingDir && (
          <button
            type="button"
            onClick={handleCopy}
            aria-label={`Copy ${code}`}
            className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 bg-slate-800 border border-slate-700 rounded-md hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-300" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        )}
        <pre className="font-mono text-[13px] leading-relaxed whitespace-pre pr-16">
          <code>{code}</code>
        </pre>
      </div>

      {note && (
        <div className="px-3.5 py-2 text-xs text-slate-600 bg-slate-50 border-t border-slate-200">
          {note}
        </div>
      )}
    </div>
  );
}
