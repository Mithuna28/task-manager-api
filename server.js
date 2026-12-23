require('dotenv').config();
const express = require('express');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

if (!process.env.JWT_SECRET) {
  console.error('Fatal error: JWT_SECRET is not defined in .env');
  process.exit(1);
}

const app = express();
app.use(express.json());

// Health check / root route
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Task Manager API is running!' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 404 fallback
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Error handler (handles malformed JSON and unexpected errors)
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON payload.' });
  }
  console.error('Unhandled server error:', err);
  return res.status(500).json({ error: 'Internal server error.' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, (err) => {
  if (err) {
    console.error(`Failed to start server on port ${PORT}:`, err.message);
    process.exit(1);
  }
  console.log(`Server running on http://localhost:${PORT}`);
});