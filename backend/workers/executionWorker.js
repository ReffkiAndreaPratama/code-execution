'use strict';

/**
 * executionWorker.js
 *
 * BullMQ worker that processes code execution jobs.
 * This file can be run as a standalone process:
 *   node workers/executionWorker.js
 *
 * Or it is imported by server.js to run in the same process
 * (suitable for single-server deployments).
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const { Worker } = require('bullmq');
const { connection, QUEUE_NAME } = require('../queue/queueConfig');
const { executeCode } = require('../services/dockerService');
const logger = require('../utils/logger');

const CONCURRENCY = parseInt(process.env.QUEUE_CONCURRENCY || '5', 10);

const worker = new Worker(
  QUEUE_NAME,
  async (job) => {
    const { language, code, stdin } = job.data;

    logger.info('Processing execution job', {
      jobId: job.id,
      language,
      codeLength: code?.length,
    });

    const result = await executeCode({ language, code, stdin });

    logger.info('Execution complete', {
      jobId: job.id,
      language,
      exitCode: result.exitCode,
      executionTime: result.executionTime,
      timedOut: result.timedOut,
    });

    return result;
  },
  {
    connection,
    concurrency: CONCURRENCY,
    // BullMQ job-level timeout (ms) — belt-and-suspenders beyond Docker timeout
    settings: {
      stalledInterval: 30_000,
    },
  }
);

worker.on('completed', (job) => {
  logger.debug('Job completed', { jobId: job.id });
});

worker.on('failed', (job, err) => {
  logger.error('Job failed', { jobId: job?.id, error: err.message });
});

worker.on('error', (err) => {
  logger.error('Worker error', { error: err.message });
});

logger.info('Execution worker started', { concurrency: CONCURRENCY, queue: QUEUE_NAME });

// Graceful shutdown
async function shutdown() {
  logger.info('Shutting down worker...');
  await worker.close();
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

module.exports = worker;
