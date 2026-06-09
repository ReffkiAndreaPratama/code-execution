'use strict';

const { Queue, Worker, QueueEvents } = require('bullmq');
const IORedis = require('ioredis');
const logger = require('../utils/logger');

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// Shared Redis connection for BullMQ
// BullMQ requires maxRetriesPerRequest: null for blocking commands
const connection = new IORedis(REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
});

connection.on('connect', () => logger.info('Redis connected'));
connection.on('error', (err) => logger.error('Redis error', { error: err.message }));

const QUEUE_NAME = 'code-execution';

const defaultJobOptions = {
  attempts: 1,           // No retries — execution is not idempotent
  removeOnComplete: 100, // Keep last 100 completed jobs
  removeOnFail: 200,
};

module.exports = { connection, QUEUE_NAME, defaultJobOptions };
