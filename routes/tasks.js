const express = require('express');
const { body, param, validationResult } = require('express-validator');
const db = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

// Protect all task routes
router.use(auth);

const taskIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('Task ID must be a positive integer'),
];

const taskValidation = [
  body('title').isString().withMessage('Title must be a string').trim().notEmpty().withMessage('Title is required'),
  body('description').optional().isString().withMessage('Description must be a string').trim(),
  body('status')
    .optional()
    .isIn(['pending', 'in_progress', 'completed'])
    .withMessage('Status must be pending, in_progress, or completed'),
];

// GET /api/tasks - Read all tasks for logged-in user
router.get('/', (req, res) => {
  db.all(
    `SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC`,
    [req.user.id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Database error.' });
      res.status(200).json({ tasks: rows });
    }
  );
});

// GET /api/tasks/:id - Read single task
router.get('/:id', taskIdValidation, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  db.get(`SELECT * FROM tasks WHERE id = ?`, [req.params.id], (err, task) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    if (task.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden.' });
    res.status(200).json({ task });
  });
});

// POST /api/tasks - Create task
router.post('/', taskValidation, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { title, description = '', status = 'pending' } = req.body;

  db.run(
    `INSERT INTO tasks (user_id, title, description, status) VALUES (?, ?, ?, ?)`,
    [req.user.id, title, description, status],
    function (err) {
      if (err) return res.status(500).json({ error: 'Database error.' });

      db.get(`SELECT * FROM tasks WHERE id = ?`, [this.lastID], (getErr, task) => {
        if (getErr) return res.status(500).json({ error: 'Database error.' });
        res.status(201).json({ message: 'Task created.', task });
      });
    }
  );
});

// PUT /api/tasks/:id - Update task
router.put('/:id', [...taskIdValidation, ...taskValidation], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  db.get(`SELECT * FROM tasks WHERE id = ?`, [req.params.id], (err, task) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    if (task.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden.' });

    const updatedTitle = req.body.title;
    const updatedDescription =
      req.body.description !== undefined ? req.body.description : task.description;
    const updatedStatus = req.body.status !== undefined ? req.body.status : task.status;

    db.run(
      `UPDATE tasks SET title = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [updatedTitle, updatedDescription, updatedStatus, req.params.id],
      function (updateErr) {
        if (updateErr) return res.status(500).json({ error: 'Database error.' });

        db.get(`SELECT * FROM tasks WHERE id = ?`, [req.params.id], (getErr, updatedTask) => {
          if (getErr) return res.status(500).json({ error: 'Database error.' });
          res.status(200).json({ message: 'Task updated.', task: updatedTask });
        });
      }
    );
  });
});

// DELETE /api/tasks/:id - Delete task
router.delete('/:id', taskIdValidation, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  db.get(`SELECT * FROM tasks WHERE id = ?`, [req.params.id], (err, task) => {
    if (err) return res.status(500).json({ error: 'Database error.' });
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    if (task.user_id !== req.user.id) return res.status(403).json({ error: 'Forbidden.' });

    db.run(`DELETE FROM tasks WHERE id = ?`, [req.params.id], (deleteErr) => {
      if (deleteErr) return res.status(500).json({ error: 'Database error.' });
      res.status(200).json({ message: 'Task deleted successfully.' });
    });
  });
});

module.exports = router;