// notifications.js — In-app notification routes
// GET    /api/notifications/my       — get my notifications (customer)
// PATCH  /api/notifications/:id/read — mark one as read (customer)
// PATCH  /api/notifications/read-all — mark all as read (customer)
// POST   /api/notifications/email    — send email to a customer (admin)
// GET    /api/notifications/all      — get all notifications (admin)

import express from 'express';
import nodemailer from 'nodemailer';
import db from '../db.js';
import verifyToken from '../middleware/verifyToken.js';
import verifyAdmin from '../middleware/verifyAdmin.js';

const router = express.Router();

// ─── Nodemailer transporter setup ─────────────────────────────
// Uses Gmail — make sure EMAIL_USER and EMAIL_PASS are set in .env
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS  // Use Gmail App Password, not your real password
  }
});

// ─── GET MY NOTIFICATIONS (customer) ─────────────────────────
router.get('/my', verifyToken, async (req, res) => {
  try {
    const [notifications] = await db.query(
      `SELECT * FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(notifications);
  } catch (err) {
    console.error('Get notifications error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── MARK ONE AS READ (customer) ──────────────────────────────
router.patch('/:id/read', verifyToken, async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ message: 'Notification marked as read' });
  } catch (err) {
    console.error('Mark read error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── MARK ALL AS READ (customer) ──────────────────────────────
router.patch('/read-all', verifyToken, async (req, res) => {
  try {
    await db.query(
      'UPDATE notifications SET is_read = true WHERE user_id = ?',
      [req.user.id]
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (err) {
    console.error('Mark all read error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── SEND EMAIL TO CUSTOMER (admin) ───────────────────────────
router.post('/email', verifyToken, verifyAdmin, async (req, res) => {
  const { user_id, subject, message } = req.body;

  if (!user_id || !subject || !message)
    return res.status(400).json({ message: 'user_id, subject and message are required' });

  try {
    // Get customer email
    const [users] = await db.query(
      'SELECT name, email FROM users WHERE id = ?',
      [user_id]
    );
    if (users.length === 0)
      return res.status(404).json({ message: 'User not found' });

    const customer = users[0];

    // Send email via Nodemailer
    await transporter.sendMail({
      from: `"Lal Hotel" <${process.env.EMAIL_USER}>`,
      to: customer.email,
      subject,
      html: `
        <h2>Dear ${customer.name},</h2>
        <p>${message}</p>
        <br/>
        <p>Best regards,<br/>Lal Hotel Team</p>
      `
    });

    // Also save as in-app notification
    await db.query(
      'INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)',
      [user_id, 'admin_message', message]
    );

    res.json({ message: 'Email sent successfully' });
  } catch (err) {
    console.error('Send email error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET ALL NOTIFICATIONS (admin) ────────────────────────────
router.get('/all', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [notifications] = await db.query(
      `SELECT n.*, u.name AS customer_name, u.email AS customer_email
       FROM notifications n
       JOIN users u ON n.user_id = u.id
       ORDER BY n.created_at DESC`
    );
    res.json(notifications);
  } catch (err) {
    console.error('Get all notifications error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;