import React, { useState } from 'react';
import {
  ChevronRight, CheckCircle2, XCircle, Clock, Trash2, Copy,
} from 'lucide-react';
import toast from 'react-hot-toast';

function DiffView({ expected, actual }) {
  const expLines = (expected || '').split('\n');
  const actLines = (actual   || '').split('\n');
  const maxLen   = Math.max(expLines.length, actLines.length);

  return (
    <div className="grid grid-cols-2 gap-1 text-xs font-mono">
      <div>
        <div className="text-[10px] text-muted uppercase tracking-wider mb-1">Expected</div>
        <div className="bg-bg-primary rounded p-2 space-y-0.5">
          {expLines.map((l, i) => (
            <div key={i} className={`leading-4 ${actLines[i] !== l ? 'text-success' : 'text-slate-300'}`}>
              {l || <span className="text-muted italic">(empty)</span>}
            </div>
          ))}
        </div>
      </div>
      <div>
        <div className="text-[10px] text-muted uppercase tracking-wider mb-1">Actual</div>
        <div className="bg-bg-primary rounded p-2 space-y-0.5">
          {actLines.map((l, i) => (
            <div key={i} className={`leading-4 ${expLines[i] !== l ? 'text-error' : 'text-slate-300'}`}>
              {l || <span className="text-muted italic">(empty)</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TestCaseItem({ testCase, result, onDelete, index }) {
  const [expanded, setExpanded] = useState(false);

  const passed   = result?.passed;
  const timedOut = result?.timedOut;
  const hasResult = !!result;

  const borderCls = hasResult
    ? timedOut  ? 'border-warning/40'
    : passed    ? 'border-success/40'
    :             'border-error/40'
    : 'border-bg-tertiary';

  const bgCls = hasResult
    ? timedOut  ? 'bg-warning/5'
    : passed    ? 'bg-success/5'
    :             'bg-error/5'
    : '';

  const StatusIcon = hasResult
    ? timedOut  ? <Clock size={13} className="text-warning" />
    : passed    ? <CheckCircle2 size={13} className="text-success" />
    :             <XCircle size={13} className="text-error" />
    : null;

  function copyExpected() {
    navigator.clipboard.writeText(testCase.expectedOutput || '');
    toast.success('Copied expected output');
  }

  return (
    <div className={`rounded-lg border ${borderCls} ${bgCls} overflow-hidden transition-colors`}>
      {/* Header */}
      <div
        className="flex items-center gap-2 px-3 py-2.5 cursor-pointer hover:bg-white/5 transition-colors"
        onClick={() => setExpanded((v) => !v)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && setExpanded((v) => !v)}
        aria-expanded={expanded}
      >
        <ChevronRight
          size={12}
          className={`text-muted transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
        />
        <span className="text-sm text-slate-300 flex-1 font-medium">
          {testCase.label || `Test ${index + 1}`}
        </span>
        {StatusIcon}
        {result?.executionTime != null && (
          <span className="text-xs text-muted tabular-nums">{result.executionTime}ms</span>
        )}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(testCase.id); }}
          className="p-1 rounded hover:bg-error/20 text-muted hover:text-error transition-colors opacity-0 group-hover:opacity-100"
          aria-label="Delete test case"
        >
          <Trash2 size={11} />
        </button>
      </div>

      {/* Expanded */}
      {expanded && (
        <div className="px-3 pb-3 space-y-3 border-t border-white/5">
          {testCase.input && (
            <div className="mt-2">
              <div className="text-[10px] text-muted uppercase tracking-wider mb-1">Input</div>
              <pre className="font-mono text-xs text-slate-300 bg-bg-primary rounded p-2 whitespace-pre-wrap break-words">
                {testCase.input}
              </pre>
            </div>
          )}

          {result && !result.passed && !result.timedOut ? (
            <DiffView expected={result.expectedOutput} actual={result.actualOutput} />
          ) : (
            <div className="mt-2">
              <div className="flex items-center justify-between mb-1">
                <div className="text-[10px] text-muted uppercase tracking-wider">Expected</div>
                <button onClick={copyExpected} className="text-muted hover:text-white transition-colors">
                  <Copy size={10} />
                </button>
              </div>
              <pre className="font-mono text-xs text-slate-300 bg-bg-primary rounded p-2 whitespace-pre-wrap break-words">
                {testCase.expectedOutput || <span className="text-muted italic">(empty)</span>}
              </pre>
            </div>
          )}

          {result?.stderr && (
            <div>
              <div className="text-[10px] text-error uppercase tracking-wider mb-1">Stderr</div>
              <pre className="font-mono text-xs text-red-400 bg-bg-primary rounded p-2 whitespace-pre-wrap break-words max-h-24 overflow-y-auto">
                {result.stderr}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
