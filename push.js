import express from 'express';
import webPush from 'web-push';
import db from '../database.js';
import { authMiddleware } from '../auth.js';

const router = express.Router();
router.use(authMiddleware);

// Generate VAPID keys (run this once, then paste into .env)
// console.log(webPush.generateVAPIDKeys());

const publicKey = process.env.VAPID_PUBLIC_KEY || 'BN7sdf...';
const privateKey = process.env.VAPID_PRIVATE_KEY || '...';

webPush.setVapidDetails(
  'mailto:admin@eroo.com',
  publicKey,
  privateKey
);

// Save subscription
router.post('/subscribe', (req, res) => {
  const { subscription } = req.body;
  db.prepare('INSERT OR REPLACE INTO push_subscriptions (user_id, endpoint, keys) VALUES (?, ?, ?)')
    .run(req.userId, subscription.endpoint, JSON.stringify(subscription.keys));
  res.json({ success: true });
});

// Trigger push (called internally when new message arrives)
export function sendPushNotification(userId, title, body, data = {}) {
  const sub = db.prepare('SELECT endpoint, keys FROM push_subscriptions WHERE user_id = ?').get(userId);
  if (!sub) return;
  try {
    webPush.sendNotification(
      { endpoint: sub.endpoint, keys: JSON.parse(sub.keys) },
      JSON.stringify({ title, body, data })
    );
  } catch (err) { console.error('Push failed:', err); }
}

export default router;