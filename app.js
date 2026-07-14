const form = document.getElementById('note-form');
const titleInput = document.getElementById('note-title');
const contentInput = document.getElementById('note-content');
const notesContainer = document.getElementById('notes');

async function loadNotes() {
  const response = await fetch('/api/notes');
  const notes = await response.json();
  renderNotes(notes);
}

function renderNotes(notes) {
  if (!notes.length) {
    notesContainer.innerHTML = '<p>No notes yet. Add one above.</p>';
    return;
  }

  notesContainer.innerHTML = notes
    .map(
      (note) => `
        <article class="note-card">
          <h3>${note.title}</h3>
          <div class="note-meta">${new Date(note.createdAt).toLocaleString()}</div>
          <p>${note.content}</p>
          <button class="delete-btn" data-id="${note.id}">Delete</button>
        </article>
      `
    )
    .join('');
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = {
    title: titleInput.value.trim(),
    content: contentInput.value.trim()
  };

  if (!payload.title || !payload.content) return;

  await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  form.reset();
  loadNotes();
});

notesContainer.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  await fetch(`/api/notes/${button.dataset.id}`, { method: 'DELETE' });
  loadNotes();
});

loadNotes();
