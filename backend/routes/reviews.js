// reviews.js — Review routes
// POST   /api/reviews              — add a review (customer)
// GET    /api/reviews/room/:roomId — get reviews for a room (public)
// GET    /api/reviews/menu/:itemId — get reviews for a menu item (public)
// DELETE /api/reviews/:id          — delete a review (admin)

import express from 'express';
import db from '../db.js';
import verifyToken from '../middleware/verifyToken.js';
import verifyAdmin from '../middleware/verifyAdmin.js';

const router = express.Router();

// ─── ADD REVIEW (customer) ────────────────────────────────────
router.post('/', verifyToken, async (req, res) => {
  const { room_id, menu_item_id, rating, comment } = req.body;
  const user_id = req.user.id;

  // Must review either a room or a menu item — not both, not neither
  if (!room_id && !menu_item_id)
    return res.status(400).json({ message: 'Provide a room_id or menu_item_id' });

  if (!rating || rating < 1 || rating > 5)
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });

  try {
    await db.query(
      `INSERT INTO reviews (user_id, room_id, menu_item_id, rating, comment)
       VALUES (?, ?, ?, ?, ?)`,
      [user_id, room_id || null, menu_item_id || null, rating, comment]
    );
    res.status(201).json({ message: 'Review added successfully' });
  } catch (err) {
    console.error('Add review error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET REVIEWS FOR A ROOM (public) ─────────────────────────
router.get('/room/:roomId', async (req, res) => {
  try {
    const [reviews] = await db.query(
      `SELECT r.*, u.name AS customer_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.room_id = ?
       ORDER BY r.created_at DESC`,
      [req.params.roomId]
    );

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

    res.json({ reviews, avgRating });
  } catch (err) {
    console.error('Get room reviews error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET REVIEWS FOR A MENU ITEM (public) ────────────────────
router.get('/menu/:itemId', async (req, res) => {
  try {
    const [reviews] = await db.query(
      `SELECT r.*, u.name AS customer_name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.menu_item_id = ?
       ORDER BY r.created_at DESC`,
      [req.params.itemId]
    );

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

    res.json({ reviews, avgRating });
  } catch (err) {
    console.error('Get menu reviews error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── DELETE REVIEW (admin) ────────────────────────────────────
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [reviews] = await db.query(
      'SELECT id FROM reviews WHERE id = ?',
      [req.params.id]
    );
    if (reviews.length === 0)
      return res.status(404).json({ message: 'Review not found' });

    await db.query('DELETE FROM reviews WHERE id = ?', [req.params.id]);
    res.json({ message: 'Review deleted successfully' });
  } catch (err) {
    console.error('Delete review error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;