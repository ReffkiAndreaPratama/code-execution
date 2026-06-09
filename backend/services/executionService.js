'use strict';

const { enqueueExecution } = require('../queue/executionQueue');
const { QueueEvents } = require('bullmq');
const { connection, QUEUE_NAME } = require('../queue/queueConfig');
const logger = require('../utils/logger');

let queueEvents;

function getQueueEvents() {
  if (!queueEvents) {
    queueEvents = new QueueEvents(QUEUE_NAME, { connection });
  }
  return queueEvents;
}

/**
 * Submit a code execution job and wait for the result.
 * Throws on queue/timeout errors; execution errors are returned in the result.
 *
 * @param {object} params
 * @param {string} params.language
 * @param {string} params.code
 * @param {string} [params.stdin]
 * @param {number} [params.timeoutMs]  - how long to wait for the job (default 15s)
 * @returns {Promise<ExecutionResult>}
 */
async function runCode({ language, code, stdin = '', timeoutMs = 15_000 }) {
  const job = await enqueueExecution({ language, code, stdin });

  const events = getQueueEvents();

  // Wait for the job to complete (or fail / timeout)
  const result = await job.waitUntilFinished(events, timeoutMs);
  return result;
}

/**
 * Run code against multiple test cases sequentially.
 * Returns an array of test results.
 */
async function runTestCases({ language, code, testCases }) {
  const results = [];

  for (const tc of testCases) {
    const result = await runCode({
      language,
      code,
      stdin: tc.input || '',
    });

    const actualOutput = (result.stdout || '').trim();
    const expectedOutput = (tc.expectedOutput || '').trim();
    const passed = actualOutput === expectedOutput;

    results.push({
      id: tc.id,
      label: tc.label || `Test ${results.length + 1}`,
      input: tc.input || '',
      expectedOutput,
      actualOutput,
      passed,
      executionTime: result.executionTime,
      timedOut: result.timedOut,
      stderr: result.stderr,
    });
  }

  return results;
}

module.exports = { runCode, runTestCases };
