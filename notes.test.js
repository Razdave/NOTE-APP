const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const { loadNotes, saveNotes, addNote, deleteNote } = require('./notes');

test('addNote stores a new note and returns it', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'note-app-'));
  const filePath = path.join(tempDir, 'notes.json');

  const notes = addNote([], { title: 'Test', content: 'Hello' }, filePath);
  assert.equal(notes.length, 1);
  assert.equal(notes[0].title, 'Test');
  assert.equal(JSON.parse(fs.readFileSync(filePath, 'utf8'))[0].content, 'Hello');
});

test('deleteNote removes a note by id', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'note-app-'));
  const filePath = path.join(tempDir, 'notes.json');

  const notes = addNote([], { title: 'One', content: 'A' }, filePath);
  const updated = deleteNote(notes, notes[0].id, filePath);
  assert.equal(updated.length, 0);
  assert.equal(fs.existsSync(filePath), true);
});
