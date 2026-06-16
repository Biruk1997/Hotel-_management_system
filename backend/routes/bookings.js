// bookings.js — Room booking routes
// POST   /api/bookings          — book a room (customer)
// GET    /api/bookings/my       — get my bookings (customer)
// PATCH  /api/bookings/:id/cancel — cancel booking with 50% refund (customer)
// GET    /api/bookings          — get all bookings (admin)
// PATCH  /api/bookings/:id/confirm — confirm booking (admin)

import express from 'express';
import db from '../db.js';
import verifyToken from '../middleware/verifyToken.js';
import verifyAdmin from '../middleware/verifyAdmin.js';
import { io } from '../server.js';

const router = express.Router();

// ─── BOOK A ROOM (customer) ───────────────────────────────────
router.post('/', verifyToken, async (req, res) => {
  const { room_id, check_in_date, check_out_date, use_loyalty_points } = req.body;
  const user_id = req.user.id;

  try {
    // Check room exists and is available
    const [rooms] = await db.query(
      'SELECT * FROM rooms WHERE id = ? AND is_available = true',
      [room_id]
    );
    if (rooms.length === 0)
      return res.status(404).json({ message: 'Room not available' });

    const room = rooms[0];

    // Calculate number of nights
    const checkIn = new Date(check_in_date);
    const checkOut = new Date(check_out_date);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));

    if (nights <= 0)
      return res.status(400).json({ message: 'Invalid dates' });

    // Calculate total price
    let total_price = room.price_per_night * nights;

    // Apply loyalty points discount if requested (100 points = 50 ETB)
    let pointsUsed = 0;
    if (use_loyalty_points) {
      const [users] = await db.query(
        'SELECT loyalty_points FROM users WHERE id = ?',
        [user_id]
      );
      const availablePoints = users[0].loyalty_points;
      pointsUsed = Math.min(availablePoints, Math.floor(total_price / 50) * 100);
      const discount = (pointsUsed / 100) * 50;
      total_price -= discount;
    }

    const refund_amount = total_price * 0.5; // 50% refund if cancelled

    // Create booking
    const [result] = await db.query(
      `INSERT INTO bookings 
        (user_id, room_id, check_in_date, check_out_date, total_price, refund_amount, status, payment_status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', 'paid')`,
      [user_id, room_id, check_in_date, check_out_date, total_price, refund_amount]
    );

    const bookingId = result.insertId;

    // Deduct loyalty points if used
    if (pointsUsed > 0) {
      await db.query(
        'UPDATE users SET loyalty_points = loyalty_points - ? WHERE id = ?',
        [pointsUsed, user_id]
      );
      await db.query(
        'INSERT INTO loyalty_transactions (user_id, points, reason) VALUES (?, ?, ?)',
        [user_id, -pointsUsed, `Redeemed for booking #${bookingId}`]
      );
    }

    // Earn loyalty points from this booking (10 points per 100 ETB)
    const pointsEarned = Math.floor(total_price / 100) * 10;
    if (pointsEarned > 0) {
      await db.query(
        'UPDATE users SET loyalty_points = loyalty_points + ? WHERE id = ?',
        [pointsEarned, user_id]
      );
      await db.query(
        'INSERT INTO loyalty_transactions (user_id, points, reason) VALUES (?, ?, ?)',
        [user_id, pointsEarned, `Earned from booking #${bookingId}`]
      );
    }

    // Save in-app notification
    await db.query(
      'INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)',
      [user_id, 'booking_confirmed', `Your booking for ${room.name} has been received and is pending confirmation.`]
    );

    res.status(201).json({
      message: 'Booking created successfully',
      bookingId,
      total_price,
      pointsEarned
    });
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET MY BOOKINGS (customer) ───────────────────────────────
router.get('/my', verifyToken, async (req, res) => {
  try {
    const [bookings] = await db.query(
      `SELECT b.*, r.name AS room_name, r.room_number, r.floor_number,
        (SELECT image_url FROM room_images WHERE room_id = r.id AND is_main = true LIMIT 1) AS room_image
       FROM bookings b
       JOIN rooms r ON b.room_id = r.id
       WHERE b.user_id = ?
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json(bookings);
  } catch (err) {
    console.error('Get my bookings error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── CANCEL BOOKING (customer) ────────────────────────────────
router.patch('/:id/cancel', verifyToken, async (req, res) => {
  try {
    // Make sure this booking belongs to the logged-in user
    const [bookings] = await db.query(
      'SELECT * FROM bookings WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.id]
    );
    if (bookings.length === 0)
      return res.status(404).json({ message: 'Booking not found' });

    const booking = bookings[0];

    if (booking.status === 'cancelled')
      return res.status(400).json({ message: 'Booking already cancelled' });

    // Cancel booking and mark as refunded
    await db.query(
      `UPDATE bookings SET status = 'cancelled', payment_status = 'refunded' WHERE id = ?`,
      [req.params.id]
    );

    // Remove loyalty points earned from this booking
    const pointsEarned = Math.floor(booking.total_price / 100) * 10;
    if (pointsEarned > 0) {
      await db.query(
        'UPDATE users SET loyalty_points = loyalty_points - ? WHERE id = ?',
        [pointsEarned, req.user.id]
      );
      await db.query(
        'INSERT INTO loyalty_transactions (user_id, points, reason) VALUES (?, ?, ?)',
        [req.user.id, -pointsEarned, `Points removed for cancelled booking #${req.params.id}`]
      );
    }

    // Save cancellation notification
    await db.query(
      'INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)',
      [req.user.id, 'booking_cancelled',
       `Your booking #${req.params.id} has been cancelled. Refund: ${booking.refund_amount} ETB`]
    );

    res.json({
      message: 'Booking cancelled',
      refund_amount: booking.refund_amount
    });
  } catch (err) {
    console.error('Cancel booking error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET ALL BOOKINGS (admin) ─────────────────────────────────
router.get('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [bookings] = await db.query(
      `SELECT b.*, u.name AS customer_name, u.email AS customer_email,
              r.name AS room_name, r.room_number
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       JOIN rooms r ON b.room_id = r.id
       ORDER BY b.created_at DESC`
    );
    res.json(bookings);
  } catch (err) {
    console.error('Get all bookings error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── CONFIRM BOOKING (admin) ──────────────────────────────────
router.patch('/:id/confirm', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [bookings] = await db.query(
      'SELECT * FROM bookings WHERE id = ?',
      [req.params.id]
    );
    if (bookings.length === 0)
      return res.status(404).json({ message: 'Booking not found' });

    await db.query(
      `UPDATE bookings SET status = 'confirmed' WHERE id = ?`,
      [req.params.id]
    );

    const booking = bookings[0];

    // Get room name for notification
    const [rooms] = await db.query(
      'SELECT name FROM rooms WHERE id = ?',
      [booking.room_id]
    );

    // Send in-app notification to customer
    await db.query(
      'INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)',
      [booking.user_id, 'booking_confirmed',
       `Your booking for ${rooms[0].name} has been confirmed!`]
    );

    // Send live notification via Socket.io
    io.to(`user_${booking.user_id}`).emit('bookingConfirmed', {
      message: `Your booking for ${rooms[0].name} is confirmed!`
    });

    res.json({ message: 'Booking confirmed' });
  } catch (err) {
    console.error('Confirm booking error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;