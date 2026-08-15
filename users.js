import express from 'express';
import { authMiddleware } from '../auth.js';
import { findUserById, updateUser, getContacts, addContact, setUserOnline } from '../database.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/me', (req, res) => {
  const user = findUserById(req.userId);
  res.json(user);
});

router.put('/me', (req, res) => {
  const { name, photo, bio } = req.body;
  updateUser(req.userId, { name, photo, bio });
  res.json({ success: true });
});

router.get('/contacts', (req, res) => {
  const contacts = getContacts(req.userId);
  res.json(contacts);
});

router.post('/contacts/sync', (req, res) => {
  const { contacts } = req.body; // [{ phone, name }]
  if (!contacts || !Array.isArray(contacts)) {
    return res.status(400).json({ error: 'Invalid contacts array' });
  }
  contacts.forEach(c => {
    if (c.phone) addContact(req.userId, c.phone, c.name || null);
  });
  res.json({ success: true });
});

router.post('/online', (req, res) => {
  const { online } = req.body;
  setUserOnline(req.userId, online);
  res.json({ success: true });
});

export default router;