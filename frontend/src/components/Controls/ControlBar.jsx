import React from 'react';
import { Play, Save, Trash2, FlaskConical, Loader2, BookOpen } from 'lucide-react';
import LanguageSelector from '../Editor/LanguageSelector';

export default function ControlBar({
  language,
  onLanguageChange,
  onRun,
  onRunTests,
  onSave,
  onClear,
  onOpenSnippets,
  isRunning,
  hasTestCases,
  runCount,
}) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-bg-secondary border-t border-bg-tertiary shrink-0">
      {/* Language selector */}
      <LanguageSelector value={language} onChange={onLanguageChange} disabled={isRunning} />

      <div className="flex-1" />

      {/* Run count indicator */}
      {runCount > 0 && (
        <span className="hidden sm:inline text-xs text-muted tabular-nums">
          {runCount} run{runCount !== 1 ? 's' : ''}
        </span>
      )}

      {/* Action buttons */}
      <div className="flex items-center gap-1.5">
        <button
          onClick={onClear}
          disabled={isRunning}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium
                     text-muted hover:text-white hover:bg-bg-tertiary border border-transparent
                     hover:border-bg-tertiary transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          title="Clear output (Ctrl+L)"
        >
          <Trash2 size={13} />
          <span className="hidden sm:inline">Clear</span>
        </button>

        <button
          onClick={onSave}
          disabled={isRunning}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium
                     text-muted hover:text-white hover:bg-bg-tertiary border border-transparent
                     hover:border-bg-tertiary transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          title="Save snippet (Ctrl+S)"
        >
          <Save size={13} />
          <span className="hidden sm:inline">Save</span>
        </button>

        <button
          onClick={onOpenSnippets}
          disabled={isRunning}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium
                     text-muted hover:text-white hover:bg-bg-tertiary border border-transparent
                     hover:border-bg-tertiary transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          title="Snippets"
        >
          <BookOpen size={13} />
          <span className="hidden sm:inline">Snippets</span>
        </button>

        {hasTestCases && (
          <button
            onClick={onRunTests}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium
                       text-accent-light bg-accent/10 hover:bg-accent/20 border border-accent/20
                       hover:border-accent/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            title="Run test cases"
          >
            {isRunning
              ? <Loader2 size={13} className="animate-spin" />
              : <FlaskConical size={13} />
            }
            <span className="hidden sm:inline">Run Tests</span>
          </button>
        )}

        {/* Primary run button */}
        <button
          onClick={onRun}
          disabled={isRunning}
          className="flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-semibold
                     bg-accent hover:bg-accent-hover text-white shadow-md shadow-accent/20
                     hover:shadow-accent/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed
                     disabled:shadow-none min-w-[100px] justify-center"
          title="Run code (Ctrl+Enter)"
        >
          {isRunning ? (
            <>
              <Loader2 size={14} className="animate-spin" />
              Running…
            </>
          ) : (
            <>
              <Play size={14} fill="currentColor" />
              Run Code
            </>
          )}
        </button>
      </div>
    </div>
  );
}
