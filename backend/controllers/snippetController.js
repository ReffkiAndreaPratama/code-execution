'use strict';

const Joi = require('joi');
const {
  saveSnippet,
  getSnippet,
  listSnippets,
  updateSnippet,
  deleteSnippet,
} = require('../services/snippetService');

const snippetSchema = Joi.object({
  title: Joi.string().max(100).default('Untitled'),
  language: Joi.string().valid('python', 'javascript', 'cpp').required(),
  code: Joi.string().max(50_000).required(),
});

async function createSnippet(req, res) {
  const { error, value } = snippetSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, error: error.message });

  const snippet = saveSnippet(value);
  return res.status(201).json({ success: true, data: snippet });
}

async function getSnippetById(req, res) {
  const snippet = getSnippet(req.params.id);
  if (!snippet) return res.status(404).json({ success: false, error: 'Snippet not found' });
  return res.json({ success: true, data: snippet });
}

async function getAllSnippets(req, res) {
  return res.json({ success: true, data: listSnippets() });
}

async function patchSnippet(req, res) {
  const updated = updateSnippet(req.params.id, req.body);
  if (!updated) return res.status(404).json({ success: false, error: 'Snippet not found' });
  return res.json({ success: true, data: updated });
}

async function removeSnippet(req, res) {
  const deleted = deleteSnippet(req.params.id);
  if (!deleted) return res.status(404).json({ success: false, error: 'Snippet not found' });
  return res.json({ success: true, message: 'Snippet deleted' });
}

module.exports = { createSnippet, getSnippetById, getAllSnippets, patchSnippet, removeSnippet };
