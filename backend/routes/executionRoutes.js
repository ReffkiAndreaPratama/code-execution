'use strict';

const { Router } = require('express');
const { runCodeHandler, runTestsHandler } = require('../controllers/executionController');
const { listHistory } = require('../controllers/historyController');
const { executionLimiter } = require('../middleware/rateLimiter');

const { SUPPORTED_LANGUAGES } = require('../utils/sanitizer');

const router = Router();

router.post('/run',  executionLimiter, runCodeHandler);
router.post('/test', executionLimiter, runTestsHandler);
router.get('/history', listHistory);

// Languages metadata endpoint
router.get('/languages', (_req, res) => {
  const languages = [
    { id: 'python',     label: 'Python 3',   version: '3.12',    icon: '🐍' },
    { id: 'javascript', label: 'JavaScript', version: 'Node 20', icon: '⚡' },
    { id: 'cpp',        label: 'C++',        version: 'GCC 13',  icon: '⚙️' },
  ];
  res.json({ success: true, data: languages });
});

module.exports = router;
