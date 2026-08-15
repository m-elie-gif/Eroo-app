import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware } from '../auth.js';
import { upload } from '../multer-config.js';
import { createPost, getFeed, likePost, unlikePost, addComment, getComments } from '../database.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/feed', (req, res) => {
  const { limit = 20, offset = 0 } = req.query;
  const posts = getFeed(req.userId, parseInt(limit), parseInt(offset));
  res.json(posts);
});

router.post('/', upload.array('media', 10), (req, res) => {
  const { text, type = 'post', location } = req.body;
  const mediaUrls = req.files.map(f => `/uploads/${f.filename}`);
  const id = uuidv4();
  createPost(id, req.userId, text, mediaUrls, type, location ? JSON.parse(location) : null);
  res.json({ id });
});

router.post('/:id/like', (req, res) => {
  likePost(req.userId, req.params.id);
  res.json({ success: true });
});

router.delete('/:id/like', (req, res) => {
  unlikePost(req.userId, req.params.id);
  res.json({ success: true });
});

router.post('/:id/comment', (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'Comment text required' });
  const id = uuidv4();
  addComment(id, req.params.id, req.userId, text);
  res.json({ id });
});

router.get('/:id/comments', (req, res) => {
  const comments = getComments(req.params.id);
  res.json(comments);
});

export default router;