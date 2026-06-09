import React from 'react';
import { ArrowDownToLine, Trash2 } from 'lucide-react';

export default function InputPanel({ value, onChange, disabled }) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1E2D3D] bg-[#162030] shrink-0">
        <div className="flex items-center gap-2">
          <ArrowDownToLine size={13} className="text-muted" />
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Stdin</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted tabular-nums">{value.length} chars</span>
          {value && (
            <button
              onClick={() => onChange('')}
              disabled={disabled}
              className="p-1 rounded text-muted hover:text-error hover:bg-error/10 transition-colors"
              title="Clear input"
            >
              <Trash2 size={11} />
            </button>
          )}
        </div>
      </div>
      <div className="flex-1 relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          placeholder={`Enter program input here (stdin)…\n\nExample:\n5\nhello world`}
          spellCheck={false}
          className="absolute inset-0 w-full h-full bg-[#0D1B2A] p-4 font-mono text-sm text-slate-200
                     placeholder-[#2D4A63] resize-none focus:outline-none
                     disabled:opacity-50 disabled:cursor-not-allowed leading-5"
          aria-label="Standard input"
        />
      </div>
    </div>
  );
}
