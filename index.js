const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { loadNotes, addNote, deleteNote } = require('./notes');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'notes.json');

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function serveStaticFile(res, filePath, contentType) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/api/notes') {
    sendJson(res, 200, loadNotes(DATA_FILE));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/api/notes') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const notes = addNote(loadNotes(DATA_FILE), payload, DATA_FILE);
        sendJson(res, 201, notes[notes.length - 1]);
      } catch (error) {
        sendJson(res, 400, { error: 'Invalid note payload' });
      }
    });
    return;
  }

  if (req.method === 'DELETE' && url.pathname.startsWith('/api/notes/')) {
    const id = url.pathname.split('/').pop();
    const notes = deleteNote(loadNotes(DATA_FILE), id, DATA_FILE);
    sendJson(res, 200, { success: true, notes });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/') {
    serveStaticFile(res, path.join(__dirname, 'index.html'), 'text/html; charset=utf-8');
    return;
  }

  if (req.method === 'GET' && url.pathname === '/style.css') {
    serveStaticFile(res, path.join(__dirname, 'style.css'), 'text/css; charset=utf-8');
    return;
  }

  if (req.method === 'GET' && url.pathname === '/app.js') {
    serveStaticFile(res, path.join(__dirname, 'app.js'), 'application/javascript; charset=utf-8');
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`Notes app listening on http://localhost:${PORT}`);
});
