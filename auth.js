import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { findUserByPhone, createUser } from '../database.js';
import { hashPassword, comparePassword, generateToken } from '../auth.js';
import twilio from 'twilio';
import dotenv from 'dotenv';
dotenv.config();

const router = express.Router();
const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);

// Store OTPs in memory (use Redis in production)
const otpStore = new Map();

router.post('/send-otp', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone required' });

  const otp = Math.floor(100000 + Math.random() * 900000);
  otpStore.set(phone, { otp, expires: Date.now() + 300000 });

  // In development, just log the OTP
  console.log(`📱 OTP for ${phone}: ${otp}`);

  try {
    // Uncomment to enable real SMS
    // await client.messages.create({
    //   body: `Your eroo OTP: ${otp}`,
    //   to: phone,
    //   from: process.env.TWILIO_PHONE
    // });
    res.json({ success: true, message: 'OTP sent (check console)' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

router.post('/verify-otp', (req, res) => {
  const { phone, otp } = req.body;
  const record = otpStore.get(phone);
  if (!record || record.otp !== parseInt(otp) || Date.now() > record.expires) {
    return res.status(401).json({ error: 'Invalid or expired OTP' });
  }

  let user = findUserByPhone(phone);
  if (!user) {
    const id = uuidv4();
    createUser(id, phone, `User_${phone.slice(-4)}`);
    user = findUserById(id);
  } else {
    user = findUserById(user.id);
  }

  const token = generateToken(user.id);
  otpStore.delete(phone);
  res.json({ token, user });
});

export default router;