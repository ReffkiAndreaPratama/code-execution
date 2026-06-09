import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import Editor, { useMonaco } from '@monaco-editor/react';
import { MONACO_OPTIONS, MONACO_THEME } from '../../utils/constants';

function defineTheme(monaco) {
  monaco.editor.defineTheme(MONACO_THEME, {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment',        foreground: '4B5563', fontStyle: 'italic' },
      { token: 'comment.line',   foreground: '4B5563', fontStyle: 'italic' },
      { token: 'comment.block',  foreground: '4B5563', fontStyle: 'italic' },
      { token: 'keyword',        foreground: '60A5FA', fontStyle: 'bold' },
      { token: 'keyword.control',foreground: 'A78BFA' },
      { token: 'string',         foreground: '86EFAC' },
      { token: 'string.escape',  foreground: '6EE7B7' },
      { token: 'number',         foreground: 'FCA5A5' },
      { token: 'type',           foreground: 'C4B5FD' },
      { token: 'type.identifier',foreground: 'C4B5FD' },
      { token: 'function',       foreground: 'FDE68A' },
      { token: 'variable',       foreground: 'E2E8F0' },
      { token: 'variable.name',  foreground: 'BAE6FD' },
      { token: 'operator',       foreground: '94A3B8' },
      { token: 'delimiter',      foreground: '64748B' },
      { token: 'tag',            foreground: '60A5FA' },
      { token: 'attribute.name', foreground: 'FDE68A' },
      { token: 'attribute.value',foreground: '86EFAC' },
    ],
    colors: {
      'editor.background':                  '#1A2332',
      'editor.foreground':                  '#E2E8F0',
      'editor.lineHighlightBackground':     '#1E2D3D',
      'editor.lineHighlightBorder':         '#1E2D3D',
      'editor.selectionBackground':         '#3B82F630',
      'editor.inactiveSelectionBackground': '#3B82F618',
      'editorLineNumber.foreground':        '#3D5166',
      'editorLineNumber.activeForeground':  '#7C9AB8',
      'editorCursor.foreground':            '#60A5FA',
      'editorCursor.background':            '#1A2332',
      'editorIndentGuide.background':       '#1E2D3D',
      'editorIndentGuide.activeBackground': '#2D4A63',
      'editor.findMatchBackground':         '#3B82F640',
      'editor.findMatchHighlightBackground':'#3B82F620',
      'editorBracketMatch.background':      '#3B82F630',
      'editorBracketMatch.border':          '#3B82F660',
      'scrollbarSlider.background':         '#1E2D3D80',
      'scrollbarSlider.hoverBackground':    '#2D4A6380',
      'scrollbarSlider.activeBackground':   '#3B82F640',
      'editorWidget.background':            '#162030',
      'editorWidget.border':                '#2D4A63',
      'editorSuggestWidget.background':     '#162030',
      'editorSuggestWidget.border':         '#2D4A63',
      'editorSuggestWidget.selectedBackground': '#1E2D3D',
      'editorHoverWidget.background':       '#162030',
      'editorHoverWidget.border':           '#2D4A63',
      'input.background':                   '#1A2332',
      'input.border':                       '#2D4A63',
      'focusBorder':                        '#3B82F6',
    },
  });
}

const CodeEditor = forwardRef(function CodeEditor(
  { language, code, onChange, onRun, onSave, readOnly = false, fontSize, wordWrap, showMinimap },
  ref
) {
  const monaco    = useMonaco();
  const editorRef = useRef(null);

  useImperativeHandle(ref, () => ({
    format: () => editorRef.current?.getAction('editor.action.formatDocument')?.run(),
    focus:  () => editorRef.current?.focus(),
  }));

  useEffect(() => {
    if (monaco) {
      defineTheme(monaco);
      monaco.editor.setTheme(MONACO_THEME);
    }
  }, [monaco]);

  // Live-update editor options without remounting
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.updateOptions({
        fontSize:    fontSize  ?? MONACO_OPTIONS.fontSize,
        wordWrap:    wordWrap  ? 'on' : 'off',
        minimap:     { enabled: showMinimap ?? false },
      });
    }
  }, [fontSize, wordWrap, showMinimap]);

  function handleEditorDidMount(editor, monacoInstance) {
    editorRef.current = editor;
    defineTheme(monacoInstance);
    monacoInstance.editor.setTheme(MONACO_THEME);

    // Ctrl+Enter → run
    editor.addCommand(
      monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.Enter,
      () => onRun?.()
    );
    // Ctrl+S → save
    editor.addCommand(
      monacoInstance.KeyMod.CtrlCmd | monacoInstance.KeyCode.KeyS,
      () => onSave?.()
    );

    editor.focus();
  }

  return (
    <div className="flex-1 overflow-hidden h-full">
      <Editor
        height="100%"
        language={language}
        value={code}
        theme={MONACO_THEME}
        options={{
          ...MONACO_OPTIONS,
          readOnly,
          fontSize:  fontSize  ?? MONACO_OPTIONS.fontSize,
          wordWrap:  wordWrap  ? 'on' : 'off',
          minimap:   { enabled: showMinimap ?? false },
        }}
        onChange={(val) => onChange?.(val ?? '')}
        onMount={handleEditorDidMount}
        loading={
          <div className="flex flex-col items-center justify-center h-full bg-[#1A2332] text-muted gap-3">
            <div className="w-6 h-6 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
            <span className="text-sm">Loading editor…</span>
          </div>
        }
      />
    </div>
  );
});

export default CodeEditor;
