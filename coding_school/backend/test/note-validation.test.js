const test = require('node:test');
const assert = require('node:assert/strict');
const { validateNoteInput } = require('../src/controllers/note.controller');

test('creates a note with trimmed fields and an optional description', () => {
  assert.deepEqual(validateNoteInput({ title: '  Ideas  ', content: '  Keep learning.  ' }), {
    title: 'Ideas',
    content: 'Keep learning.',
  });
});

test('rejects empty note titles and content', () => {
  assert.throws(() => validateNoteInput({ title: '  ', content: 'Text' }), /title is required/);
  assert.throws(() => validateNoteInput({ title: 'Title', content: '  ' }), /content is required/);
});

test('rejects fields that could alter note ownership', () => {
  assert.throws(
    () => validateNoteInput({ title: 'Title', content: 'Text', owner: 'another-user' }),
    /Only title, description, and content/,
  );
});

test('requires a non-empty patch with only supported fields', () => {
  assert.throws(() => validateNoteInput({}, true), /at least one field/);
  assert.deepEqual(validateNoteInput({ description: ' Updated ' }, true), { description: 'Updated' });
});

test('enforces field length limits', () => {
  assert.throws(() => validateNoteInput({ title: 'x'.repeat(121), content: 'Text' }), /120 characters/);
});
