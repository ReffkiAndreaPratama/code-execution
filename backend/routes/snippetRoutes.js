'use strict';

const { Router } = require('express');
const {
  createSnippet,
  getSnippetById,
  getAllSnippets,
  patchSnippet,
  removeSnippet,
} = require('../controllers/snippetController');

const router = Router();

router.post('/',        createSnippet);
router.get('/',         getAllSnippets);
router.get('/:id',      getSnippetById);
router.patch('/:id',    patchSnippet);
router.delete('/:id',   removeSnippet);

module.exports = router;
