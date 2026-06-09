'use strict';

/**
 * dockerService.js
 *
 * Responsible for spawning isolated Docker containers to execute user code.
 *
 * Security measures:
 *  - --network none          : no network access
 *  - --read-only             : read-only root filesystem
 *  - --tmpfs /tmp            : writable scratch space only in /tmp
 *  - --memory / --cpus       : resource limits
 *  - --pids-limit            : prevent fork bombs
 *  - --cap-drop ALL          : drop all Linux capabilities
 *  - --security-opt no-new-privileges
 *  - --rm                    : auto-remove container on exit
 *  - timeout enforced via `timeout` command inside container AND
 *    a Node.js AbortController on the host side
 */

const { execFile } = require('child_process');
const { promisify } = require('util');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const os = require('os');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

const execFileAsync = promisify(execFile);

// ── Configuration ────────────────────────────────────────────────────────────
const MAX_EXECUTION_TIME_MS = parseInt(process.env.MAX_EXECUTION_TIME_MS || '5000', 10);
const MAX_MEMORY_MB = parseInt(process.env.MAX_MEMORY_MB || '128', 10);
const MAX_CPU = parseFloat(process.env.MAX_CPU_PERCENT || '0.5');

const DOCKER_IMAGES = {
  python:     process.env.DOCKER_IMAGE_PYTHON     || 'cep-python:latest',
  javascript: process.env.DOCKER_IMAGE_JAVASCRIPT || 'cep-javascript:latest',
  cpp:        process.env.DOCKER_IMAGE_CPP        || 'cep-cpp:latest',
};

// Language-specific execution config
const LANG_CONFIG = {
  python: {
    image: DOCKER_IMAGES.python,
    filename: 'solution.py',
    // timeout wrapper + run
    cmd: (timeoutSec) => `timeout ${timeoutSec} python3 /sandbox/solution.py`,
  },
  javascript: {
    image: DOCKER_IMAGES.javascript,
    filename: 'solution.js',
    cmd: (timeoutSec) => `timeout ${timeoutSec} node /sandbox/solution.js`,
  },
  cpp: {
    image: DOCKER_IMAGES.cpp,
    filename: 'solution.cpp',
    // compile then run; compilation errors go to stderr
    cmd: (timeoutSec) =>
      `g++ -O2 -o /tmp/solution /sandbox/solution.cpp 2>&1 && timeout ${timeoutSec} /tmp/solution`,
  },
};

// ── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Create a temporary directory on the host, write the code file and
 * optionally an input file.  Returns the dir path.
 */
async function createSandboxDir(language, code, stdin) {
  const dir = await fsp.mkdtemp(path.join(os.tmpdir(), 'cep-'));
  const { filename } = LANG_CONFIG[language];
  await fsp.writeFile(path.join(dir, filename), code, 'utf8');
  if (stdin) {
    await fsp.writeFile(path.join(dir, 'input.txt'), stdin, 'utf8');
  }
  return dir;
}

/**
 * Remove the temporary directory after execution.
 */
async function cleanupDir(dir) {
  try {
    await fsp.rm(dir, { recursive: true, force: true });
  } catch (err) {
    logger.warn('Failed to clean up sandbox dir', { dir, error: err.message });
  }
}

// ── Main export ──────────────────────────────────────────────────────────────

/**
 * Execute code inside a Docker container.
 *
 * @param {object} params
 * @param {string} params.language  - 'python' | 'javascript' | 'cpp'
 * @param {string} params.code      - source code
 * @param {string} [params.stdin]   - standard input
 * @returns {Promise<{stdout, stderr, exitCode, executionTime, timedOut}>}
 */
async function executeCode({ language, code, stdin = '' }) {
  const langCfg = LANG_CONFIG[language];
  if (!langCfg) throw new Error(`Unsupported language: ${language}`);

  const sandboxDir = await createSandboxDir(language, code, stdin);
  const timeoutSec = Math.ceil(MAX_EXECUTION_TIME_MS / 1000);
  const containerName = `cep-run-${uuidv4()}`;

  // Build the shell command to run inside the container
  // If stdin file exists, redirect it; otherwise use /dev/null
  const hasInput = stdin && stdin.trim().length > 0;
  const innerCmd = langCfg.cmd(timeoutSec) + (hasInput ? ' < /sandbox/input.txt' : ' < /dev/null');

  const dockerArgs = [
    'run',
    '--rm',
    '--name', containerName,
    '--network', 'none',
    '--read-only',
    '--tmpfs', '/tmp:rw,noexec,nosuid,size=64m',
    '--memory', `${MAX_MEMORY_MB}m`,
    '--memory-swap', `${MAX_MEMORY_MB}m`,   // disable swap
    '--cpus', String(MAX_CPU),
    '--pids-limit', '64',
    '--cap-drop', 'ALL',
    '--security-opt', 'no-new-privileges',
    '--user', '65534:65534',                // nobody:nogroup
    '-v', `${sandboxDir}:/sandbox:ro`,      // mount code read-only
    langCfg.image,
    'sh', '-c', innerCmd,
  ];

  const startTime = Date.now();
  let stdout = '';
  let stderr = '';
  let exitCode = 0;
  let timedOut = false;

  // Host-side abort controller as a safety net beyond the inner `timeout` cmd
  const controller = new AbortController();
  const hostTimeout = setTimeout(() => {
    timedOut = true;
    controller.abort();
    // Best-effort kill the container if it's still running
    execFile('docker', ['kill', containerName], () => {});
  }, MAX_EXECUTION_TIME_MS + 2000); // give 2s grace beyond inner timeout

  try {
    const result = await execFileAsync('docker', dockerArgs, {
      signal: controller.signal,
      maxBuffer: 1024 * 1024, // 1 MB output cap
    });
    stdout = result.stdout || '';
    stderr = result.stderr || '';
  } catch (err) {
    if (err.code === 'ABORT_ERR' || timedOut) {
      timedOut = true;
      stderr = 'Execution timed out.';
      exitCode = 124;
    } else {
      stdout = err.stdout || '';
      stderr = err.stderr || '';
      exitCode = err.code ?? 1;

      // `timeout` command exits with 124 when it kills the process
      if (exitCode === 124) {
        timedOut = true;
        stderr = 'Execution timed out.';
      }
    }
  } finally {
    clearTimeout(hostTimeout);
    await cleanupDir(sandboxDir);
  }

  const executionTime = Date.now() - startTime;

  return {
    stdout: stdout.slice(0, 100_000), // cap output at 100 KB
    stderr: stderr.slice(0, 10_000),
    exitCode,
    executionTime,
    timedOut,
  };
}

module.exports = { executeCode, DOCKER_IMAGES, LANG_CONFIG };
