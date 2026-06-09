'use strict';

const Joi = require('joi');
const { addHistory } = require('../services/snippetService');
const logger = require('../utils/logger');
const { sanitizeCode, sanitizeInput, validateLanguage } = require('../utils/sanitizer');

// Auto-select execution service based on USE_QUEUE env var
const useQueue = process.env.USE_QUEUE !== 'false';
let executionSvc;
if (useQueue) {
  try {
    executionSvc = require('../services/executionService');
    logger.info('Using queue-based execution (Redis + BullMQ)');
  } catch {
    executionSvc = require('../services/directExecutionService');
    logger.warn('Queue unavailable — falling back to direct execution');
  }
} else {
  executionSvc = require('../services/directExecutionService');
  logger.info('Direct execution mode (USE_QUEUE=false)');
}

const { runCode, runTestCases } = executionSvc;

// ── Validation schemas ────────────────────────────────────────────────────────

const runSchema = Joi.object({
  language: Joi.string().valid('python', 'javascript', 'cpp').required(),
  code: Joi.string().max(50_000).required(),
  input: Joi.string().max(10_000).allow('').default(''),
});

const testSchema = Joi.object({
  language: Joi.string().valid('python', 'javascript', 'cpp').required(),
  code: Joi.string().max(50_000).required(),
  testCases: Joi.array()
    .items(
      Joi.object({
        id: Joi.string().required(),
        label: Joi.string().max(100).optional(),
        input: Joi.string().max(10_000).allow('').default(''),
        expectedOutput: Joi.string().max(10_000).allow('').required(),
      })
    )
    .min(1)
    .max(20)
    .required(),
});

// ── Controllers ───────────────────────────────────────────────────────────────

/**
 * POST /run
 */
async function runCodeHandler(req, res, next) {
  try {
    const { error, value } = runSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, error: error.message });

    const langResult = validateLanguage(value.language);
    if (!langResult.ok) return res.status(400).json({ success: false, error: langResult.error });

    const codeResult = sanitizeCode(value.code);
    if (!codeResult.ok) return res.status(400).json({ success: false, error: codeResult.error });

    const inputResult = sanitizeInput(value.input);
    if (!inputResult.ok) return res.status(400).json({ success: false, error: inputResult.error });

    const result = await runCode({
      language: langResult.value,
      code: codeResult.value,
      stdin: inputResult.value,
    });

    // Record in history (fire-and-forget)
    addHistory({
      language: langResult.value,
      code: codeResult.value,
      stdin: inputResult.value,
      stdout: result.stdout,
      stderr: result.stderr,
      exitCode: result.exitCode,
      executionTime: result.executionTime,
      timedOut: result.timedOut,
    });

    return res.json({
      success: true,
      data: {
        stdout: result.stdout,
        stderr: result.stderr,
        exitCode: result.exitCode,
        executionTime: result.executionTime,
        timedOut: result.timedOut,
        status: result.timedOut
          ? 'timeout'
          : result.exitCode === 0
          ? 'success'
          : 'error',
      },
    });
  } catch (err) {
    logger.error('runCodeHandler error', { error: err.message });
    next(err);
  }
}

/**
 * POST /test
 */
async function runTestsHandler(req, res, next) {
  try {
    const { error, value } = testSchema.validate(req.body);
    if (error) return res.status(400).json({ success: false, error: error.message });

    const langResult = validateLanguage(value.language);
    if (!langResult.ok) return res.status(400).json({ success: false, error: langResult.error });

    const codeResult = sanitizeCode(value.code);
    if (!codeResult.ok) return res.status(400).json({ success: false, error: codeResult.error });

    const results = await runTestCases({
      language: langResult.value,
      code: codeResult.value,
      testCases: value.testCases,
    });

    const passed = results.filter((r) => r.passed).length;
    const total  = results.length;

    return res.json({
      success: true,
      data: {
        results,
        summary: { passed, failed: total - passed, total },
      },
    });
  } catch (err) {
    logger.error('runTestsHandler error', { error: err.message });
    next(err);
  }
}

module.exports = { runCodeHandler, runTestsHandler };
