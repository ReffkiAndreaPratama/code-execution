import React, { useState } from 'react';
import { Plus, FlaskConical, CheckCircle2, XCircle, X, Loader2 } from 'lucide-react';
import TestCaseItem from './TestCaseItem';

function genId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);
}

function AddForm({ onAdd, onCancel }) {
  const [label,    setLabel]    = useState('');
  const [input,    setInput]    = useState('');
  const [expected, setExpected] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!expected.trim() && !input.trim()) return;
    onAdd({ label, input, expectedOutput: expected });
    setLabel(''); setInput(''); setExpected('');
  }

  return (
    <form onSubmit={submit} className="p-3 border-b border-bg-tertiary bg-bg-primary/60 space-y-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold text-slate-300">New Test Case</span>
        <button type="button" onClick={onCancel} className="text-muted hover:text-white transition-colors">
          <X size={13} />
        </button>
      </div>
      <input
        type="text"
        placeholder="Label (optional)"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        className="w-full bg-bg-secondary border border-bg-tertiary rounded-md px-3 py-1.5
                   text-sm text-slate-200 placeholder-slate-600 focus:outline-none
                   focus:ring-1 focus:ring-accent focus:border-accent/50 transition-colors"
      />
      <div>
        <label className="text-[10px] text-muted uppercase tracking-wider block mb-1">Input (stdin)</label>
        <textarea
          placeholder="5&#10;hello world"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={2}
          className="w-full bg-bg-secondary border border-bg-tertiary rounded-md px-3 py-1.5
                     text-sm font-mono text-slate-200 placeholder-slate-600 resize-none
                     focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent/50 transition-colors"
        />
      </div>
      <div>
        <label className="text-[10px] text-muted uppercase tracking-wider block mb-1">Expected Output *</label>
        <textarea
          placeholder="10"
          value={expected}
          onChange={(e) => setExpected(e.target.value)}
          rows={2}
          required
          className="w-full bg-bg-secondary border border-bg-tertiary rounded-md px-3 py-1.5
                     text-sm font-mono text-slate-200 placeholder-slate-600 resize-none
                     focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent/50 transition-colors"
        />
      </div>
      <div className="flex gap-2 pt-1">
        <button type="submit" className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md
                                         bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors">
          <Plus size={12} />
          Add Test Case
        </button>
        <button type="button" onClick={onCancel}
                className="px-3 py-1.5 rounded-md bg-bg-tertiary hover:bg-slate-600 text-slate-300 text-xs transition-colors">
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function TestCasePanel({ testCases, setTestCases, testResults, isRunning }) {
  const [showForm, setShowForm] = useState(false);

  function addTestCase({ label, input, expectedOutput }) {
    setTestCases((prev) => [
      ...prev,
      {
        id: genId(),
        label: label.trim() || `Test ${prev.length + 1}`,
        input,
        expectedOutput,
      },
    ]);
    setShowForm(false);
  }

  function deleteTestCase(id) {
    setTestCases((prev) => prev.filter((tc) => tc.id !== id));
  }

  const resultMap = testResults?.results
    ? Object.fromEntries(testResults.results.map((r) => [r.id, r]))
    : {};

  const summary = testResults?.summary;
  const allPassed = summary && summary.failed === 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-[#1E2D3D] bg-[#162030] shrink-0">
        <div className="flex items-center gap-2">
          <FlaskConical size={13} className="text-muted" />
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Tests</span>
          {testCases.length > 0 && (
            <span className="text-xs bg-bg-tertiary text-muted px-1.5 py-0.5 rounded-full">
              {testCases.length}
            </span>
          )}
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-1 px-2 py-1 rounded-md text-xs text-muted
                     hover:text-white hover:bg-bg-tertiary transition-colors"
        >
          <Plus size={12} />
          Add
        </button>
      </div>

      {/* Summary bar */}
      {summary && (
        <div className={`flex items-center gap-3 px-4 py-2 border-b border-bg-tertiary text-xs
          ${allPassed ? 'bg-success/10' : 'bg-error/10'}`}>
          <span className="flex items-center gap-1.5 text-success font-medium">
            <CheckCircle2 size={12} />
            {summary.passed} passed
          </span>
          {summary.failed > 0 && (
            <span className="flex items-center gap-1.5 text-error font-medium">
              <XCircle size={12} />
              {summary.failed} failed
            </span>
          )}
          <span className="text-muted ml-auto">{summary.total} total</span>
        </div>
      )}

      {/* Running indicator */}
      {isRunning && testResults?.running && (
        <div className="flex items-center gap-2 px-4 py-2 border-b border-bg-tertiary bg-accent/5 text-xs text-accent-light">
          <Loader2 size={12} className="animate-spin" />
          Running test cases…
        </div>
      )}

      {/* Add form */}
      {showForm && <AddForm onAdd={addTestCase} onCancel={() => setShowForm(false)} />}

      {/* List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {testCases.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted gap-3 py-8 opacity-70">
            <div className="w-12 h-12 rounded-xl bg-bg-secondary flex items-center justify-center">
              <FlaskConical size={22} strokeWidth={1.5} className="text-muted/60" />
            </div>
            <div className="text-center">
              <p className="text-sm text-slate-400">No test cases</p>
              <p className="text-xs text-muted mt-1">Click "Add" to create one</p>
            </div>
          </div>
        ) : (
          <div className="space-y-2 group">
            {testCases.map((tc, i) => (
              <TestCaseItem
                key={tc.id}
                testCase={tc}
                result={resultMap[tc.id]}
                onDelete={deleteTestCase}
                index={i}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
