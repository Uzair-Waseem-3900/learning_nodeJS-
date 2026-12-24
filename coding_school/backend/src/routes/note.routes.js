const express = require('express');
const {
  createNote,
  deleteNote,
  listNotes,
  updateNote,
} = require('../controllers/note.controller');
const { requireAuth, requireTrustedOrigin } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(requireAuth);
router.get('/', listNotes);
router.post('/', requireTrustedOrigin, createNote);
router.patch('/:id', requireTrustedOrigin, updateNote);
router.delete('/:id', requireTrustedOrigin, deleteNote);

module.exports = router;
