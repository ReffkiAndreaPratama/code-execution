export const LANGUAGES = [
  {
    id: 'python',
    label: 'Python 3',
    monacoLang: 'python',
    icon: '🐍',
    filename: 'solution.py',
    color: '#3B82F6',
    version: '3.12',
    defaultCode: `# Python 3.12
def solve():
    n = int(input("Enter a number: "))
    print(f"Result: {n * 2}")

solve()
`,
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    monacoLang: 'javascript',
    icon: '⚡',
    filename: 'solution.js',
    color: '#F59E0B',
    version: 'Node 20',
    defaultCode: `// JavaScript — Node.js 20
const readline = require('readline');

const rl = readline.createInterface({ input: process.stdin });

rl.question('Enter a number: ', (line) => {
  const n = parseInt(line.trim(), 10);
  console.log(\`Result: \${n * 2}\`);
  rl.close();
});
`,
  },
  {
    id: 'cpp',
    label: 'C++',
    monacoLang: 'cpp',
    icon: '⚙️',
    filename: 'solution.cpp',
    color: '#8B5CF6',
    version: 'GCC 13',
    defaultCode: `// C++ — GCC 13
#include <iostream>
#include <string>
using namespace std;

int main() {
    int n;
    cout << "Enter a number: ";
    cin >> n;
    cout << "Result: " << n * 2 << endl;
    return 0;
}
`,
  },
];

export const LANGUAGE_MAP = Object.fromEntries(LANGUAGES.map((l) => [l.id, l]));

export const EXECUTION_STATUS = {
  IDLE:    'idle',
  RUNNING: 'running',
  SUCCESS: 'success',
  ERROR:   'error',
  TIMEOUT: 'timeout',
};

export const MONACO_THEME = 'cep-dark';

export const DEFAULT_FONT_SIZE = 14;

export const MONACO_OPTIONS = {
  fontSize: DEFAULT_FONT_SIZE,
  fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
  fontLigatures: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  lineNumbers: 'on',
  renderLineHighlight: 'line',
  tabSize: 4,
  insertSpaces: true,
  wordWrap: 'off',
  automaticLayout: true,
  padding: { top: 16, bottom: 16 },
  scrollbar: {
    verticalScrollbarSize: 6,
    horizontalScrollbarSize: 6,
    useShadows: false,
  },
  overviewRulerLanes: 0,
  hideCursorInOverviewRuler: true,
  renderWhitespace: 'none',
  bracketPairColorization: { enabled: true },
  suggest: { showKeywords: true },
  smoothScrolling: true,
  cursorBlinking: 'smooth',
  cursorSmoothCaretAnimation: 'on',
  formatOnPaste: true,
  formatOnType: false,
  contextmenu: true,
  mouseWheelZoom: true,
  glyphMargin: false,
  folding: true,
  foldingHighlight: true,
  showFoldingControls: 'mouseover',
  matchBrackets: 'always',
  renderIndentGuides: true,
  colorDecorators: true,
};

export const KEYBOARD_SHORTCUTS = [
  { keys: ['Ctrl', 'Enter'], description: 'Run code' },
  { keys: ['Ctrl', 'S'], description: 'Save snippet' },
  { keys: ['Ctrl', 'L'], description: 'Clear output' },
  { keys: ['Ctrl', '/'], description: 'Toggle comment' },
  { keys: ['Ctrl', 'Z'], description: 'Undo' },
  { keys: ['Ctrl', 'Shift', 'F'], description: 'Format code' },
  { keys: ['F11'], description: 'Toggle fullscreen editor' },
  { keys: ['Ctrl', 'K'], description: 'Show shortcuts' },
];
