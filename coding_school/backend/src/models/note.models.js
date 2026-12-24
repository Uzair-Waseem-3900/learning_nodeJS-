const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120,
  },
  description: {
    type: String,
    trim: true,
    maxlength: 280,
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20000,
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
}, {
  timestamps: true,
  versionKey: false,
});

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;