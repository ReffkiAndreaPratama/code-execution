'use strict';

const { Queue } = require('bullmq');
const { connection, QUEUE_NAME, defaultJobOptions } = require('./queueConfig');
const logger = require('../utils/logger');

let executionQueue;

function getQueue() {
  if (!executionQueue) {
    executionQueue = new Queue(QUEUE_NAME, {
      connection,
      defaultJobOptions,
    });
    logger.info('Execution queue initialised', { queue: QUEUE_NAME });
  }
  return executionQueue;
}

/**
 * Add a code execution job to the queue.
 * Returns the BullMQ Job object.
 */
async function enqueueExecution(jobData) {
  const queue = getQueue();
  const job = await queue.add('execute', jobData, {
    ...defaultJobOptions,
    // Individual job timeout handled inside the worker via Docker --timeout
  });
  logger.info('Job enqueued', { jobId: job.id, language: jobData.language });
  return job;
}

module.exports = { getQueue, enqueueExecution };
