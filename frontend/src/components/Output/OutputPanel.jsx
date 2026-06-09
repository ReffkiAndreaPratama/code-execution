import React, { useEffect, useRef, useState } from 'react';
import { Copy, Terminal, AlertTriangle, Clock, CheckCircle2, XCircle, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';
import StatusBadge from './StatusBadge';
import { EXECUTION_STATUS } from '../../utils/constants';

function AnsiText({ text }) {
  // Very basic ANSI color stripping — keeps output readable
  const clean = text.replace(/\x1B\[[0-9;]*m/g, '');
  return <>{clean}</>;
}

function OutputLine({ line, index }) {
  return (
    <div className="flex group">
      <span className="select-none text-[#2D4A63] w-8 shrink-0 text-right pr-3 text-xs leading-5 tabular-nums">
        {index + 1}
      </span>
      <span className="flex-1 text-slate-200 leading-5 break-all">
        <AnsiText text={line} />
      </span>
    </div>
  );
}

export default function OutputPanel({ output, isRunning }) {
  const scrollRef  = useRef(null);
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [output.stdout, output.stderr, autoScroll]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
    setAutoScroll(atBottom);
  }

  function copyOutput() {
    const text = [output.stdout, output.stderr].filter(Boolean).join('\n---\n');
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => toast.success('Copied!'));
  }

  function scrollToBottom() {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      setAutoScroll(true);
    }
  }

  const hasOutput = output.stdout || output.stderr;
  const isIdle    = output.status === EXECUTION_STATUS.IDLE;
  const stdoutLines = (output.stdout || '').split('\n');
  // Remove trailing empty line from split
  if (stdoutLines[stdoutLines.length - 1] === '') stdoutLines.pop();

  return (
    <div className="flex flex-col h-full relative">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1E2D3D] bg-[#162030] shrink-0">
        <div className="flex items-center gap-2.5">
          <Terminal size={13} className="text-muted" />
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Output</span>
          <StatusBadge status={output.status} />
        </div>
        <div className="flex items-center gap-2">
          {output.executionTime != null && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <Clock size={11} />
              <span className="tabular-nums">{output.executionTime}ms</span>
            </span>
          )}
          {output.exitCode != null && !output.timedOut && (
            <span className={`flex items-center gap-1 text-xs ${output.exitCode === 0 ? 'text-success' : 'text-error'}`}>
              {output.exitCode === 0
                ? <CheckCircle2 size={11} />
                : <XCircle size={11} />
              }
              <span>exit {output.exitCode}</span>
            </span>
          )}
          <button
            onClick={copyOutput}
            disabled={!hasOutput}
            className="p-1.5 rounded hover:bg-bg-tertiary text-muted hover:text-slate-300
                       transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            title="Copy output"
          >
            <Copy size={12} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto font-mono text-sm bg-[#0D1B2A]"
      >
        {/* Running indicator */}
        {isRunning && (
          <div className="flex items-center gap-2 px-4 py-3 text-accent-light text-xs border-b border-[#1E2D3D]">
            <div className="flex gap-0.5">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="w-1 h-1 rounded-full bg-accent animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }}
                />
              ))}
            </div>
            Executing code…
          </div>
        )}

        {/* Empty state */}
        {!isRunning && isIdle && !hasOutput && (
          <div className="flex flex-col items-center justify-center h-full text-muted gap-3 py-12">
            <div className="w-12 h-12 rounded-xl bg-bg-secondary flex items-center justify-center">
              <Terminal size={22} strokeWidth={1.5} className="text-muted/60" />
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-400">No output yet</p>
              <p className="text-xs text-muted mt-1">Press <kbd className="px-1 py-0.5 rounded bg-bg-tertiary border border-slate-600 text-slate-400 text-[10px]">Ctrl+Enter</kbd> to run</p>
            </div>
          </div>
        )}

        {/* Stdout */}
        {output.stdout && (
          <div className="py-2">
            {stdoutLines.length > 0 && (
              <div className="px-2 py-1 mb-1">
                <span className="text-[10px] text-muted uppercase tracking-widest">stdout</span>
              </div>
            )}
            <div className="px-2 space-y-0">
              {stdoutLines.map((line, i) => (
                <OutputLine key={i} line={line} index={i} />
              ))}
            </div>
          </div>
        )}

        {/* Stderr */}
        {output.stderr && (
          <div className={`py-2 ${output.stdout ? 'border-t border-[#1E2D3D]' : ''}`}>
            <div className="px-2 py-1 mb-1 flex items-center gap-1.5">
              <AlertTriangle size={11} className={output.timedOut ? 'text-warning' : 'text-error'} />
              <span className={`text-[10px] uppercase tracking-widest ${output.timedOut ? 'text-warning' : 'text-error'}`}>
                {output.timedOut ? 'timeout' : 'stderr'}
              </span>
            </div>
            <pre className={`px-4 text-xs whitespace-pre-wrap break-words leading-5 ${output.timedOut ? 'text-warning/80' : 'text-red-400'}`}>
              {output.stderr}
            </pre>
          </div>
        )}

        {/* Padding at bottom */}
        <div className="h-4" />
      </div>

      {/* Scroll-to-bottom button */}
      {!autoScroll && hasOutput && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-4 right-4 p-1.5 rounded-full bg-accent shadow-lg
                     text-white hover:bg-accent-hover transition-all animate-bounce"
          title="Scroll to bottom"
        >
          <ChevronDown size={14} />
        </button>
      )}
    </div>
  );
}
