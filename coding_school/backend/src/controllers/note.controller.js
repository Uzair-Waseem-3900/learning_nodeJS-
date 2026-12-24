const Note = require('../models/note.models');
const { AppError } = require('../utils/app-error');
const { asyncHandler } = require('../utils/async-handler');

function validateNoteInput(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Please submit note details.', 400);
  }

  const allowedFields = ['title', 'description', 'content'];
  const unexpectedFields = Object.keys(body).filter((key) => !allowedFields.includes(key));
  if (unexpectedFields.length) {
    throw new AppError('Only title, description, and content can be changed.', 400);
  }
  if (partial && Object.keys(body).length === 0) {
    throw new AppError('Add at least one field to update.', 400);
  }

  const input = {};
  for (const [field, maxLength] of [['title', 120], ['description', 280], ['content', 20000]]) {
    if (!(field in body)) {
      if (!partial && field === 'content') {
        throw new AppError('Note content is required.', 400);
      }
      continue;
    }

    if (typeof body[field] !== 'string') {
      throw new AppError(`${field} must be text.`, 400);
    }
    const value = body[field].trim();
    if (field === 'title' && !value) {
      throw new AppError('A note title is required.', 400);
    }
    if (field === 'content' && !value) {
      throw new AppError('Note content is required.', 400);
    }
    if (value.length > maxLength) {
      throw new AppError(`${field} must be ${maxLength} characters or fewer.`, 400);
    }
    input[field] = value;
  }

  return input;
}

const listNotes = asyncHandler(async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 100) : '';
  const filter = { owner: req.user._id };
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escapedSearch, $options: 'i' } },
      { description: { $regex: escapedSearch, $options: 'i' } },
      { content: { $regex: escapedSearch, $options: 'i' } },
    ];
  }

  const notes = await Note.find(filter).sort({ updatedAt: -1 }).lean();
  return res.status(200).json(notes);
});

const createNote = asyncHandler(async (req, res) => {
  const note = await Note.create({
    ...validateNoteInput(req.body),
    owner: req.user._id,
  });
  return res.status(201).json(note);
});

const updateNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: validateNoteInput(req.body, true) },
    { new: true, runValidators: true },
  );
  if (!note) {
    throw new AppError('Note not found.', 404);
  }
  return res.status(200).json(note);
});

const deleteNote = asyncHandler(async (req, res) => {
  const note = await Note.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!note) {
    throw new AppError('Note not found.', 404);
  }
  return res.status(200).json({ message: 'Note deleted successfully.' });
});

module.exports = { listNotes, createNote, updateNote, deleteNote, validateNoteInput };
