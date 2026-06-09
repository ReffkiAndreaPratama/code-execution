import React, { useState } from 'react';
import { BookOpen, Trash2, Download, X, Search, Clock } from 'lucide-react';
import { LANGUAGE_MAP } from '../../utils/constants';

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return 'just now';
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

export default function SnippetManager({ snippets, onLoad, onDelete, onClose }) {
  const [search, setSearch] = useState('');

  const filtered = snippets.filter(
    (s) =>
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.language.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1E2D3D] bg-[#162030] shrink-0">
        <div className="flex items-center gap-2">
          <BookOpen size={13} className="text-muted" />
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Snippets</span>
          {snippets.length > 0 && (
            <span className="text-xs bg-bg-tertiary text-muted px-1.5 py-0.5 rounded-full">
              {snippets.length}
            </span>
          )}
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded hover:bg-bg-tertiary text-muted hover:text-white transition-colors"
          aria-label="Close snippets"
        >
          <X size={13} />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-bg-tertiary">
        <div className="relative">
          <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
          <input
            type="text"
            placeholder="Search snippets…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg-primary border border-bg-tertiary rounded-md pl-7 pr-3 py-1.5
                       text-sm text-slate-200 placeholder-slate-600 focus:outline-none
                       focus:ring-1 focus:ring-accent focus:border-accent/50 transition-colors"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted gap-3 py-8 opacity-70">
            <div className="w-12 h-12 rounded-xl bg-bg-secondary flex items-center justify-center">
              <BookOpen size={22} strokeWidth={1.5} className="text-muted/60" />
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-400">{search ? 'No matches' : 'No snippets saved'}</p>
              <p className="text-xs text-muted mt-1">{search ? 'Try a different search' : 'Save code with Ctrl+S'}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-1">
            {filtered.map((snippet) => {
              const lang = LANGUAGE_MAP[snippet.language];
              return (
                <div
                  key={snippet.id}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg hover:bg-bg-tertiary/60
                             transition-colors group cursor-default"
                >
                  <span className="text-base shrink-0">{lang?.icon || '📄'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-200 truncate font-medium">{snippet.title}</div>
                    <div className="flex items-center gap-2 text-xs text-muted mt-0.5">
                      <span className="capitalize">{snippet.language}</span>
                      <span>·</span>
                      <span className="flex items-center gap-0.5">
                        <Clock size={9} />
                        {timeAgo(snippet.updatedAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onLoad(snippet)}
                      className="p-1.5 rounded-md hover:bg-accent/20 text-muted hover:text-accent transition-colors"
                      title="Load snippet"
                    >
                      <Download size={13} />
                    </button>
                    <button
                      onClick={() => onDelete(snippet.id)}
                      className="p-1.5 rounded-md hover:bg-error/20 text-muted hover:text-error transition-colors"
                      title="Delete snippet"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
