import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '50mb' })); // For large photo uploads
app.use(express.static(path.join(__dirname)));

// In-memory storage (in production, use a database)
let events = [];

// Load events from file if exists
const eventsFile = path.join(__dirname, 'events.json');
if (fs.existsSync(eventsFile)) {
  try {
    events = JSON.parse(fs.readFileSync(eventsFile, 'utf8'));
  } catch (e) {
    console.log('Error loading events.json, starting fresh');
  }
}

// Save events to file
function saveEvents() {
  fs.writeFileSync(eventsFile, JSON.stringify(events, null, 2));
}

// API Routes
app.get('/api/events', (req, res) => {
  res.json(events);
});

app.get('/api/events/:code', (req, res) => {
  const event = events.find(e => e.code === req.params.code);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  res.json(event);
});

app.post('/api/events', (req, res) => {
  const newEvent = req.body;
  events.push(newEvent);
  saveEvents();
  res.json(newEvent);
});

app.put('/api/events/:code', (req, res) => {
  const event = events.find(e => e.code === req.params.code);
  if (!event) {
    return res.status(404).json({ error: 'Event not found' });
  }
  Object.assign(event, req.body);
  saveEvents();
  res.json(event);
});

app.delete('/api/events/:code', (req, res) => {
  const index = events.findIndex(e => e.code === req.params.code);
  if (index === -1) {
    return res.status(404).json({ error: 'Event not found' });
  }
  events.splice(index, 1);
  saveEvents();
  res.json({ success: true });
});

// Catch all handler: send back index.html for client-side routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});