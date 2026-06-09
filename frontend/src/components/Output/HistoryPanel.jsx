import React, { useState, useEffect } from 'react';
import { History, ChevronRight, Clock, CheckCircle2, XCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { fetchHistory } from '../../services/api';
import { LANGUAGE_MAP } from '../../utils/constants';

function HistoryItem({ item, onRestore }) {
  const [expanded, setExpanded] = useState(false);
  const lang = LANGUAGE_MAP[item.language];

  const statusIcon = item.timedOut
    ? <AlertTriangle size={12} className="text-warning" />
    : item.exitCode === 0
    ? <CheckCircle2 size={12} className="text-success" />
    : <XCircle size={12} className="text-error" />;

  const time = new Date(item.timestamp);
  const timeStr = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div className="border border-bg-tertiary rounded-lg overflow-hidden">
      <div
        className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-bg-tertiary/40 transition-colors"
        onClick={() => setExpanded((v) => !v)}
      >
        <ChevronRight size={12} className={`text-muted transition-transform ${expanded ? 'rotate-90' : ''}`} />
        <span className="text-sm">{lang?.icon}</span>
        <span className="text-xs text-slate-300 flex-1 truncate font-mono">
          {item.code?.split('\n')[0]?.slice(0, 40) || '(empty)'}
        </span>
        {statusIcon}
        <span className="text-xs text-muted flex items-center gap-1">
          <Clock size={10} />
          {item.executionTime}ms
        </span>
        <span className="text-xs text-muted">{timeStr}</span>
      </div>

      {expanded && (
        <div className="border-t border-bg-tertiary bg-bg-primary/50 p-3 space-y-2">
          <pre className="text-xs font-mono text-slate-300 whitespace-pre-wrap break-words max-h-32 overflow-y-auto bg-bg-primary rounded p-2">
            {item.code}
          </pre>
          {item.stdout && (
            <div>
              <div className="text-[10px] text-muted uppercase tracking-wider mb-1">stdout</div>
              <pre className="text-xs font-mono text-slate-200 whitespace-pre-wrap break-words max-h-20 overflow-y-auto bg-bg-primary rounded p-2">
                {item.stdout}
              </pre>
            </div>
          )}
          {item.stderr && (
            <div>
              <div className="text-[10px] text-error uppercase tracking-wider mb-1">stderr</div>
              <pre className="text-xs font-mono text-red-400 whitespace-pre-wrap break-words max-h-20 overflow-y-auto bg-bg-primary rounded p-2">
                {item.stderr}
              </pre>
            </div>
          )}
          <button
            onClick={() => onRestore(item)}
            className="flex items-center gap-1.5 text-xs text-accent hover:text-accent-light transition-colors"
          >
            <RefreshCw size={11} />
            Restore this code
          </button>
        </div>
      )}
    </div>
  );
}

export default function HistoryPanel({ onRestore }) {
  const [items, setItems]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchHistory(50);
      setItems(res.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1E2D3D] bg-[#162030] shrink-0">
        <div className="flex items-center gap-2">
          <History size={13} className="text-muted" />
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">History</span>
          <span className="text-xs text-muted">({items.length})</span>
        </div>
        <button
          onClick={load}
          className="p-1.5 rounded text-muted hover:text-white hover:bg-bg-tertiary transition-colors"
          title="Refresh"
        >
          <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {loading && (
          <div className="flex items-center justify-center py-8 text-muted text-sm gap-2">
            <div className="w-4 h-4 border-2 border-muted/30 border-t-muted rounded-full animate-spin" />
            Loading…
          </div>
        )}
        {error && (
          <div className="text-xs text-error text-center py-4">{error}</div>
        )}
        {!loading && !error && items.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted text-sm gap-2 py-8 opacity-60">
            <History size={28} strokeWidth={1} />
            <p>No execution history yet</p>
          </div>
        )}
        {items.map((item) => (
          <HistoryItem key={item.id} item={item} onRestore={onRestore} />
        ))}
      </div>
    </div>
  );
}
