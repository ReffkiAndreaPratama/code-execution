import React, { useState, useEffect, useRef } from 'react';
import { Save, X } from 'lucide-react';

export default function SaveDialog({ defaultTitle = '', onSave, onClose }) {
  const [title, setTitle] = useState(defaultTitle);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  function handleSubmit(e) {
    e.preventDefault();
    onSave(title.trim() || 'Untitled');
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-bg-secondary border border-bg-tertiary rounded-xl shadow-2xl w-full max-w-sm mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-bg-tertiary">
          <div className="flex items-center gap-2">
            <Save size={15} className="text-accent" />
            <span className="font-semibold text-white text-sm">Save Snippet</span>
          </div>
          <button onClick={onClose} className="text-muted hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-xs text-muted uppercase tracking-wider block mb-2">
              Snippet Title
            </label>
            <input
              ref={inputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="My awesome snippet"
              maxLength={100}
              className="w-full bg-bg-primary border border-bg-tertiary rounded-lg px-3 py-2
                         text-sm text-slate-200 placeholder-slate-600 focus:outline-none
                         focus:ring-2 focus:ring-accent/50 focus:border-accent/50 transition-colors"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg
                         bg-accent hover:bg-accent-hover text-white text-sm font-semibold transition-colors"
            >
              <Save size={14} />
              Save
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-bg-tertiary hover:bg-slate-600 text-slate-300 text-sm transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
