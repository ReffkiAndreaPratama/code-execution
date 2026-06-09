'use strict';

/**
 * directExecutionService.js
 *
 * Fallback execution service that runs code directly (no Redis/BullMQ queue).
 * Used when Redis is not available (e.g., local dev without Docker).
 *
 * In production, use executionService.js (queue-based).
 */

const { executeCode } = require('./dockerService');
const { addHistory }  = require('./snippetService');
const logger = require('../utils/logger');

async function runCode({ language, code, stdin = '' }) {
  logger.info('Direct execution (no queue)', { language });
  return executeCode({ language, code, stdin });
}

async function runTestCases({ language, code, testCases }) {
  const results = [];

  for (const tc of testCases) {
    const result = await runCode({ language, code, stdin: tc.input || '' });

    const actualOutput   = (result.stdout || '').trim();
    const expectedOutput = (tc.expectedOutput || '').trim();
    const passed         = actualOutput === expectedOutput;

    results.push({
      id:             tc.id,
      label:          tc.label || `Test ${results.length + 1}`,
      input:          tc.input || '',
      expectedOutput,
      actualOutput,
      passed,
      executionTime:  result.executionTime,
      timedOut:       result.timedOut,
      stderr:         result.stderr,
    });
  }

  return results;
}

module.exports = { runCode, runTestCases };
