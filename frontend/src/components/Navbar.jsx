import React, { useState } from 'react';
import { Terminal, Keyboard, Share2, Check, Zap } from 'lucide-react';
import { KEYBOARD_SHORTCUTS } from '../utils/constants';
import { encodeShare } from '../utils/storage';
import toast from 'react-hot-toast';

function ShortcutsModal({ onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-bg-secondary border border-bg-tertiary rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-bg-tertiary">
          <div className="flex items-center gap-2">
            <Keyboard size={16} className="text-accent" />
            <span className="font-semibold text-white">Keyboard Shortcuts</span>
          </div>
          <button
            onClick={onClose}
            className="text-muted hover:text-white transition-colors text-lg leading-none"
            aria-label="Close"
          >
            ×
          </button>
        </div>
        <div className="p-4 space-y-1">
          {KEYBOARD_SHORTCUTS.map((s, i) => (
            <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-bg-tertiary/50">
              <span className="text-sm text-slate-300">{s.description}</span>
              <div className="flex items-center gap-1">
                {s.keys.map((k, j) => (
                  <React.Fragment key={j}>
                    <kbd className="px-2 py-0.5 rounded bg-bg-primary border border-slate-600 text-slate-300 text-xs font-mono">
                      {k}
                    </kbd>
                    {j < s.keys.length - 1 && <span className="text-muted text-xs">+</span>}
                  </React.Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Navbar({ language, code, isRunning }) {
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [copied, setCopied] = useState(false);

  function handleShare() {
    const token = encodeShare(language, code);
    if (!token) { toast.error('Failed to generate share link'); return; }
    const url = `${window.location.origin}${window.location.pathname}?share=${token}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      toast.success('Share link copied!');
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <>
      <header className="flex items-center justify-between px-4 py-2.5 bg-bg-secondary border-b border-bg-tertiary shrink-0 z-10">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-accent to-blue-700 text-white shadow-lg shadow-accent/20">
            <Zap size={14} strokeWidth={2.5} />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white tracking-tight">CodeSandbox</span>
            <span className="hidden sm:inline text-xs text-muted border-l border-bg-tertiary pl-2">
              Secure Execution
            </span>
          </div>
        </div>

        {/* Center status */}
        <div className="hidden md:flex items-center gap-1.5 text-xs">
          <span className={`w-1.5 h-1.5 rounded-full ${isRunning ? 'bg-warning animate-pulse' : 'bg-success'}`} />
          <span className="text-muted">{isRunning ? 'Running…' : 'Ready'}</span>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          {/* Keyboard shortcut hint */}
          <div className="hidden lg:flex items-center gap-1 text-xs text-muted mr-2">
            <kbd className="px-1.5 py-0.5 rounded bg-bg-tertiary border border-slate-600 text-slate-400 font-mono text-[10px]">Ctrl</kbd>
            <span>+</span>
            <kbd className="px-1.5 py-0.5 rounded bg-bg-tertiary border border-slate-600 text-slate-400 font-mono text-[10px]">↵</kbd>
            <span className="ml-0.5">Run</span>
          </div>

          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs text-muted
                       hover:text-white hover:bg-bg-tertiary transition-all"
            title="Copy share link"
          >
            {copied ? <Check size={13} className="text-success" /> : <Share2 size={13} />}
            <span className="hidden sm:inline">{copied ? 'Copied!' : 'Share'}</span>
          </button>

          <button
            onClick={() => setShowShortcuts(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs text-muted
                       hover:text-white hover:bg-bg-tertiary transition-all"
            title="Keyboard shortcuts (Ctrl+K)"
          >
            <Keyboard size={13} />
            <span className="hidden sm:inline">Shortcuts</span>
          </button>
        </div>
      </header>

      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}
    </>
  );
}
