'use strict';

const rateLimit = require('express-rate-limit');

/**
 * Strict limiter for execution endpoints — these are expensive.
 */
const executionLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30,             // 30 executions per minute per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many execution requests. Please wait before trying again.',
  },
});

/**
 * General API limiter.
 */
const generalLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: 'Too many requests. Please slow down.',
  },
});

module.exports = { executionLimiter, generalLimiter };
