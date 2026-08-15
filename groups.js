import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware } from '../auth.js';
import { createGroup, addGroupMember, getGroups, findUserByPhone } from '../database.js';

const router = express.Router();
router.use(authMiddleware);

router.get('/', (req, res) => {
  const groups = getGroups(req.userId);
  res.json(groups);
});

router.post('/', (req, res) => {
  const { name, members, isChannel } = req.body;
  if (!name || !members || members.length < 1) {
    return res.status(400).json({ error: 'Name and at least one member required' });
  }
  const id = uuidv4();
  createGroup(id, name, req.userId, isChannel || false);
  addGroupMember(id, req.userId);
  members.forEach(phone => {
    const user = findUserByPhone(phone);
    if (user) addGroupMember(id, user.id);
  });
  res.json({ id });
});

export default router;