import express from 'express';
import { authMiddleware } from '../auth.js';
import { getMessages, saveMessage, deleteMessage, updateMessageStatus } from '../database.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
router.use(authMiddleware);

router.get('/:chatId', (req, res) => {
  const msgs = getMessages(req.params.chatId);
  res.json(msgs);
});

router.post('/', (req, res) => {
  const { chatId, text, media, type = 'text', replyTo } = req.body;
  if (!chatId) return res.status(400).json({ error: 'chatId required' });
  const id = uuidv4();
  saveMessage(id, chatId, req.userId, text, media, type, replyTo);
  res.json({ id });
});

router.delete('/:messageId', (req, res) => {
  deleteMessage(req.params.messageId);
  res.json({ success: true });
});

router.post('/:messageId/read', (req, res) => {
  updateMessageStatus(req.params.messageId, 'read');
  res.json({ success: true });
});

export default router;