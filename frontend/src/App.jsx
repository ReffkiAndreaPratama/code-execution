import React, { useState, useCallback, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';

import Navbar         from './components/Navbar';
import CodeEditor     from './components/Editor/CodeEditor';
import EditorToolbar  from './components/Editor/EditorToolbar';
import OutputPanel    from './components/Output/OutputPanel';
import HistoryPanel   from './components/Output/HistoryPanel';
import ControlBar     from './components/Controls/ControlBar';
import InputPanel     from './components/Controls/InputPanel';
import TestCasePanel  from './components/TestCases/TestCasePanel';
import SnippetManager from './components/Snippets/SnippetManager';
import SaveDialog     from './components/Snippets/SaveDialog';

import { useCodeExecution }  from './hooks/useCodeExecution';
import { useSnippets }       from './hooks/useSnippets';
import { useEditorSettings } from './hooks/useEditorSettings';
import { LANGUAGE_MAP }      from './utils/constants';
import { lsGet, lsSet, decodeShare } from './utils/storage';

// ── Right panel tabs ──────────────────────────────────────────────────────────
const RIGHT_TABS = [
  { id: 'output',   label: 'Output',   dot: null },
  { id: 'input',    label: 'Input',    dot: null },
  { id: 'tests',    label: 'Tests',    dot: null },
  { id: 'history',  label: 'History',  dot: null },
  { id: 'snippets', label: 'Snippets', dot: null },
];

// ── Resizable split ───────────────────────────────────────────────────────────
function useResizableSplit(defaultPct = 68) {
  const [splitPct, setSplitPct] = useState(() => lsGet('splitPct', defaultPct));
  const dragging = useRef(false);
  const containerRef = useRef(null);

  function onMouseDown(e) {
    e.preventDefault();
    dragging.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }

  useEffect(() => {
    function onMouseMove(e) {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct  = ((e.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(80, Math.max(30, pct));
      setSplitPct(clamped);
    }
    function onMouseUp() {
      if (dragging.current) {
        dragging.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        setSplitPct((p) => { lsSet('splitPct', p); return p; });
      }
    }
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  return { splitPct, containerRef, onMouseDown };
}

export default function App() {
  const [language, setLanguage]     = useState(() => lsGet('language', 'python'));
  const [code, setCode]             = useState(() => lsGet('code', LANGUAGE_MAP['python'].defaultCode));
  const [stdin, setStdin]           = useState(() => lsGet('stdin', ''));
  const [testCases, setTestCases]   = useState(() => lsGet('testCases', []));
  const [rightTab, setRightTab]     = useState('output');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [isFullscreen, setIsFullscreen]     = useState(false);

  const editorRef = useRef(null);

  const {
    output, testResults, isRunning, runCount,
    execute, executeTests, clearOutput,
  } = useCodeExecution();

  const { snippets, save: saveSnippet, remove: removeSnippet } = useSnippets();

  const {
    fontSize, setFontSize,
    wordWrap, setWordWrap,
    showMinimap, setMinimap,
  } = useEditorSettings();

  const { splitPct, containerRef, onMouseDown } = useResizableSplit(68);

  // ── Persist code/language/stdin to localStorage ───────────────────────────
  useEffect(() => { lsSet('code', code); }, [code]);
  useEffect(() => { lsSet('language', language); }, [language]);
  useEffect(() => { lsSet('stdin', stdin); }, [stdin]);
  useEffect(() => { lsSet('testCases', testCases); }, [testCases]);

  // ── Load shared code from URL ─────────────────────────────────────────────
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token  = params.get('share');
    if (!token) return;
    const shared = decodeShare(token);
    if (shared) {
      setLanguage(shared.language);
      setCode(shared.code);
      toast.success('Shared code loaded!');
      // Clean URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // ── Language change ───────────────────────────────────────────────────────
  function handleLanguageChange(lang) {
    if (lang === language) return;
    const hasCustomCode = code !== LANGUAGE_MAP[language]?.defaultCode;
    if (hasCustomCode) {
      if (!window.confirm('Switch language? Your current code will be replaced with the default template.')) return;
    }
    setLanguage(lang);
    setCode(LANGUAGE_MAP[lang].defaultCode);
    clearOutput();
  }

  // ── Run code ──────────────────────────────────────────────────────────────
  const handleRun = useCallback(() => {
    if (isRunning) return;
    setRightTab('output');
    execute({ language, code, input: stdin });
  }, [isRunning, language, code, stdin, execute]);

  // ── Run tests ─────────────────────────────────────────────────────────────
  const handleRunTests = useCallback(() => {
    if (isRunning || testCases.length === 0) return;
    setRightTab('tests');
    executeTests({ language, code, testCases });
  }, [isRunning, language, code, testCases, executeTests]);

  // ── Save snippet ──────────────────────────────────────────────────────────
  function handleSave() {
    setShowSaveDialog(true);
  }

  async function handleSaveConfirm(title) {
    setShowSaveDialog(false);
    await saveSnippet({ title, language, code });
  }

  // ── Load snippet ──────────────────────────────────────────────────────────
  function handleLoadSnippet(snippet) {
    setLanguage(snippet.language);
    setCode(snippet.code);
    clearOutput();
    setRightTab('output');
    toast.success(`Loaded: ${snippet.title}`);
  }

  // ── Restore from history ──────────────────────────────────────────────────
  function handleRestoreHistory(item) {
    setLanguage(item.language);
    setCode(item.code);
    if (item.stdin) setStdin(item.stdin);
    clearOutput();
    setRightTab('output');
    toast.success('Code restored from history');
  }

  // ── Format code ───────────────────────────────────────────────────────────
  function handleFormat() {
    editorRef.current?.format();
  }

  // ── Fullscreen toggle ─────────────────────────────────────────────────────
  function toggleFullscreen() {
    setIsFullscreen((v) => !v);
  }

  // ── Global keyboard shortcuts ─────────────────────────────────────────────
  useEffect(() => {
    function onKeyDown(e) {
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && e.key === 'Enter') { e.preventDefault(); handleRun(); }
      if (ctrl && e.key === 's')     { e.preventDefault(); handleSave(); }
      if (ctrl && e.key === 'l')     { e.preventDefault(); clearOutput(); }
      if (ctrl && e.key === 'k')     { e.preventDefault(); /* shortcuts modal handled in Navbar */ }
      if (e.key === 'F11')           { e.preventDefault(); toggleFullscreen(); }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRun, clearOutput]);

  // ── Sync right tab when tests finish ─────────────────────────────────────
  useEffect(() => {
    if (testResults && !testResults.running) setRightTab('tests');
  }, [testResults]);

  const editorPct  = isFullscreen ? 100 : splitPct;
  const outputPct  = isFullscreen ? 0   : 100 - splitPct;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-bg-primary select-none">
      {/* Navbar */}
      <Navbar language={language} code={code} isRunning={isRunning} />

      {/* Progress bar */}
      {isRunning && (
        <div className="h-0.5 bg-bg-tertiary shrink-0">
          <div className="h-full bg-accent animate-progress-bar" />
        </div>
      )}

      {/* Main layout */}
      <div ref={containerRef} className="flex flex-1 overflow-hidden">

        {/* ── Left: Code Editor ── */}
        <div
          className={`flex flex-col min-w-0 transition-all duration-200 ${isFullscreen ? 'w-full' : ''}`}
          style={isFullscreen ? {} : { width: `${editorPct}%` }}
        >
          <EditorToolbar
            language={language}
            code={code}
            fontSize={fontSize}
            onFontSizeChange={setFontSize}
            wordWrap={wordWrap}
            onWordWrapToggle={() => setWordWrap(!wordWrap)}
            showMinimap={showMinimap}
            onMinimapToggle={() => setMinimap(!showMinimap)}
            onFormat={handleFormat}
            isFullscreen={isFullscreen}
            onFullscreenToggle={toggleFullscreen}
          />
          <div className="flex-1 overflow-hidden select-text">
            <CodeEditor
              ref={editorRef}
              language={LANGUAGE_MAP[language]?.monacoLang || language}
              code={code}
              onChange={setCode}
              onRun={handleRun}
              onSave={handleSave}
              readOnly={isRunning}
              fontSize={fontSize}
              wordWrap={wordWrap}
              showMinimap={showMinimap}
            />
          </div>
        </div>

        {/* ── Resize handle ── */}
        {!isFullscreen && (
          <div
            onMouseDown={onMouseDown}
            className="w-1 bg-bg-tertiary hover:bg-accent/60 cursor-col-resize shrink-0
                       transition-colors active:bg-accent group relative"
            title="Drag to resize"
          >
            <div className="absolute inset-y-0 -left-1 -right-1" />
          </div>
        )}

        {/* ── Right: Panels ── */}
        {!isFullscreen && (
          <div
            className="flex flex-col min-w-0"
            style={{ width: `${outputPct}%` }}
          >
            {/* Tab bar */}
            <div className="flex border-b border-bg-tertiary bg-bg-secondary shrink-0 overflow-x-auto">
              {RIGHT_TABS.map((tab) => {
                const isActive = rightTab === tab.id;
                const badge = tab.id === 'tests' && testCases.length > 0
                  ? testCases.length
                  : null;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setRightTab(tab.id)}
                    className={`relative px-3 py-2.5 text-xs font-medium whitespace-nowrap transition-colors
                      ${isActive ? 'text-white' : 'text-muted hover:text-slate-300'}`}
                    role="tab"
                    aria-selected={isActive}
                  >
                    {tab.label}
                    {badge && (
                      <span className="ml-1 text-[10px] bg-bg-tertiary text-muted px-1 py-0.5 rounded-full">
                        {badge}
                      </span>
                    )}
                    {isActive && (
                      <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-accent rounded-t-full" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-hidden">
              {rightTab === 'output' && (
                <OutputPanel output={output} isRunning={isRunning} />
              )}
              {rightTab === 'input' && (
                <InputPanel value={stdin} onChange={setStdin} disabled={isRunning} />
              )}
              {rightTab === 'tests' && (
                <TestCasePanel
                  testCases={testCases}
                  setTestCases={setTestCases}
                  testResults={testResults}
                  isRunning={isRunning}
                />
              )}
              {rightTab === 'history' && (
                <HistoryPanel onRestore={handleRestoreHistory} />
              )}
              {rightTab === 'snippets' && (
                <SnippetManager
                  snippets={snippets}
                  onLoad={handleLoadSnippet}
                  onDelete={removeSnippet}
                  onClose={() => setRightTab('output')}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {/* Control bar */}
      <ControlBar
        language={language}
        onLanguageChange={handleLanguageChange}
        onRun={handleRun}
        onRunTests={handleRunTests}
        onSave={handleSave}
        onClear={clearOutput}
        onOpenSnippets={() => setRightTab('snippets')}
        isRunning={isRunning}
        hasTestCases={testCases.length > 0}
        runCount={runCount}
      />

      {/* Save dialog */}
      {showSaveDialog && (
        <SaveDialog
          defaultTitle={`${LANGUAGE_MAP[language]?.label} snippet`}
          onSave={handleSaveConfirm}
          onClose={() => setShowSaveDialog(false)}
        />
      )}
    </div>
  );
}
