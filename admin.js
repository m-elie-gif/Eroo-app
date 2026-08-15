import express from 'express';
import { authMiddleware } from '../auth.js';
import db from '../database.js';

const router = express.Router();
router.use(authMiddleware);

// Simple admin check: user with phone 'admin' or hardcoded
router.use((req, res, next) => {
  const user = db.prepare('SELECT phone FROM users WHERE id = ?').get(req.userId);
  if (!user || user.phone !== '+1234567890') { // change to your admin phone
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
});

router.get('/stats', (req, res) => {
  const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  const totalPosts = db.prepare('SELECT COUNT(*) as count FROM posts').get().count;
  const totalGroups = db.prepare('SELECT COUNT(*) as count FROM groups').get().count;
  const totalMessages = db.prepare('SELECT COUNT(*) as count FROM messages').get().count;
  res.json({ totalUsers, totalPosts, totalGroups, totalMessages });
});

router.get('/users', (req, res) => {
  const users = db.prepare('SELECT id, name, phone, photo, created_at FROM users').all();
  res.json(users);
});

router.delete('/users/:id', (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

router.delete('/posts/:id', (req, res) => {
  db.prepare('DELETE FROM posts WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

export default router;