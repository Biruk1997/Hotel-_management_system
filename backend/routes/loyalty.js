// loyalty.js — Loyalty points routes
// GET    /api/loyalty/my           — get my points balance + history (customer)
// GET    /api/loyalty/all          — get all customers balances (admin)
// GET    /api/loyalty/tiers        — get tier rules (public)

import express from 'express';
import db from '../db.js';
import verifyToken from '../middleware/verifyToken.js';
import verifyAdmin from '../middleware/verifyAdmin.js';

const router = express.Router();

// ─── Tier rules (could be moved to DB later for admin config) ─
const TIERS = [
  {
    name: 'Bronze',
    name_am: 'ብሮንዝ',
    min: 0,
    max: 999,
    discount: 0,
    perk: 'Access to loyalty program'
  },
  {
    name: 'Silver',
    name_am: 'ብር',
    min: 1000,
    max: 4999,
    discount: 5,
    perk: 'Priority support'
  },
  {
    name: 'Gold',
    name_am: 'ወርቅ',
    min: 5000,
    max: Infinity,
    discount: 10,
    perk: 'Free room upgrade if available'
  }
];

// Helper — get tier based on points
const getTier = (points) => {
  return TIERS.find(t => points >= t.min && points <= t.max);
};

// ─── GET MY LOYALTY INFO (customer) ───────────────────────────
router.get('/my', verifyToken, async (req, res) => {
  try {
    // Get current points balance
    const [users] = await db.query(
      'SELECT loyalty_points FROM users WHERE id = ?',
      [req.user.id]
    );
    const points = users[0].loyalty_points;
    const tier = getTier(points);

    // Get full transaction history
    const [transactions] = await db.query(
      `SELECT * FROM loyalty_transactions
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({ points, tier, transactions });
  } catch (err) {
    console.error('Get loyalty error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET ALL CUSTOMERS LOYALTY (admin) ────────────────────────
router.get('/all', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT id, name, email, loyalty_points
       FROM users
       WHERE role = 'customer'
       ORDER BY loyalty_points DESC`
    );

    // Attach tier to each customer
    const result = users.map(user => ({
      ...user,
      tier: getTier(user.loyalty_points)
    }));

    res.json(result);
  } catch (err) {
    console.error('Get all loyalty error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET TIER RULES (public) ──────────────────────────────────
router.get('/tiers', async (req, res) => {
  // Return tier info without Infinity (not JSON-serializable)
  const tiers = TIERS.map(t => ({
    ...t,
    max: t.max === Infinity ? null : t.max
  }));
  res.json(tiers);
});

export default router;