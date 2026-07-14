const fs = require('node:fs');
const path = require('node:path');

function ensureDataFile(filePath) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, '[]', 'utf8');
  }
}

function loadNotes(filePath = path.join(__dirname, 'data', 'notes.json')) {
  ensureDataFile(filePath);
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function saveNotes(notes, filePath = path.join(__dirname, 'data', 'notes.json')) {
  ensureDataFile(filePath);
  fs.writeFileSync(filePath, JSON.stringify(notes, null, 2), 'utf8');
  return notes;
}

function addNote(notes, note, filePath = path.join(__dirname, 'data', 'notes.json')) {
  const newNote = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2),
    title: note.title || 'Untitled',
    content: note.content || '',
    createdAt: new Date().toISOString()
  };

  const nextNotes = [...notes, newNote];
  return saveNotes(nextNotes, filePath);
}

function deleteNote(notes, id, filePath = path.join(__dirname, 'data', 'notes.json')) {
  const nextNotes = notes.filter((note) => note.id !== id);
  return saveNotes(nextNotes, filePath);
}

module.exports = { loadNotes, saveNotes, addNote, deleteNote };
