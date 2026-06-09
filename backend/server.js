'use strict';

require('dotenv').config();

const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const executionRoutes            = require('./routes/executionRoutes');
const snippetRoutes              = require('./routes/snippetRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');
const { generalLimiter }         = require('./middleware/rateLimiter');
const logger                     = require('./utils/logger');

// Start the BullMQ worker in the same process (single-server mode).
// Skipped automatically if Redis is unavailable (USE_QUEUE=false).
if (process.env.USE_QUEUE !== 'false') {
  try {
    require('./workers/executionWorker');
  } catch (e) {
    logger.warn('Worker failed to start — running in direct execution mode', { error: e.message });
  }
}

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Security middleware ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── General middleware ────────────────────────────────────────────────────────
app.use(morgan('combined', {
  stream: { write: (msg) => logger.info(msg.trim()) },
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(generalLimiter);

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api', executionRoutes);
app.use('/api/snippets', snippetRoutes);

// ── Error handling ────────────────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  logger.info(`Server listening on port ${PORT}`, { env: process.env.NODE_ENV });
});

module.exports = app;
