'use strict';

const { getHistory } = require('../services/snippetService');

async function listHistory(req, res) {
  const limit = Math.min(parseInt(req.query.limit || '50', 10), 100);
  return res.json({ success: true, data: getHistory(limit) });
}

module.exports = { listHistory };
