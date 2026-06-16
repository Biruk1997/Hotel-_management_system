// orders.js — Food order routes
// POST   /api/orders           — place a new order (customer)
// GET    /api/orders/my        — get my orders (customer)
// GET    /api/orders           — get all orders (admin)
// PATCH  /api/orders/:id/done  — mark order as done + notify (admin)

import express from 'express';
import db from '../db.js';
import verifyToken from '../middleware/verifyToken.js';
import verifyAdmin from '../middleware/verifyAdmin.js';
import { io } from '../server.js';

const router = express.Router();

// ─── PLACE ORDER (customer) ───────────────────────────────────
router.post('/', verifyToken, async (req, res) => {
  const { room_id, order_type, items } = req.body;
  // items = [{ menu_item_id, quantity }, ...]
  const user_id = req.user.id;

  if (!items || items.length === 0)
    return res.status(400).json({ message: 'No items in order' });

  try {
    // Get prices from DB (never trust prices from frontend)
    const itemIds = items.map(i => i.menu_item_id);
    const [menuItems] = await db.query(
      `SELECT * FROM menu_items WHERE id IN (${itemIds.map(() => '?').join(',')})`,
      itemIds
    );

    // Calculate total price
    let total_price = 0;
    const orderItems = items.map(item => {
      const menuItem = menuItems.find(m => m.id === item.menu_item_id);
      if (!menuItem) throw new Error(`Menu item ${item.menu_item_id} not found`);
      const lineTotal = menuItem.price * item.quantity;
      total_price += lineTotal;
      return { menu_item_id: item.menu_item_id, quantity: item.quantity, price: menuItem.price };
    });

    // Create order
    const [result] = await db.query(
      `INSERT INTO orders (user_id, room_id, order_type, total_price, status)
       VALUES (?, ?, ?, ?, 'preparing')`,
      [user_id, room_id || null, order_type, total_price]
    );

    const orderId = result.insertId;

    // Insert each order item
    const orderItemValues = orderItems.map(item => [
      orderId, item.menu_item_id, item.quantity, item.price
    ]);
    await db.query(
      'INSERT INTO order_items (order_id, menu_item_id, quantity, price) VALUES ?',
      [orderItemValues]
    );

    // Earn loyalty points (5 points per 100 ETB on food)
    const pointsEarned = Math.floor(total_price / 100) * 5;
    if (pointsEarned > 0) {
      await db.query(
        'UPDATE users SET loyalty_points = loyalty_points + ? WHERE id = ?',
        [pointsEarned, user_id]
      );
      await db.query(
        'INSERT INTO loyalty_transactions (user_id, points, reason) VALUES (?, ?, ?)',
        [user_id, pointsEarned, `Earned from order #${orderId}`]
      );
    }

    // Save in-app notification
    await db.query(
      'INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)',
      [user_id, 'order_placed', `Your order #${orderId} is being prepared 🍽️`]
    );

    res.status(201).json({ message: 'Order placed successfully', orderId, total_price, pointsEarned });
  } catch (err) {
    console.error('Place order error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET MY ORDERS (customer) ─────────────────────────────────
router.get('/my', verifyToken, async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, 
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'name', mi.name,
            'name_am', mi.name_am,
            'quantity', oi.quantity,
            'price', oi.price
          )
        ) AS items
       FROM orders o
       JOIN order_items oi ON o.id = oi.order_id
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       WHERE o.user_id = ?
       GROUP BY o.id
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json(orders);
  } catch (err) {
    console.error('Get my orders error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET ALL ORDERS (admin) ───────────────────────────────────
router.get('/', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*, u.name AS customer_name, u.email AS customer_email,
        JSON_ARRAYAGG(
          JSON_OBJECT(
            'name', mi.name,
            'quantity', oi.quantity,
            'price', oi.price
          )
        ) AS items
       FROM orders o
       JOIN users u ON o.user_id = u.id
       JOIN order_items oi ON o.id = oi.order_id
       JOIN menu_items mi ON oi.menu_item_id = mi.id
       GROUP BY o.id
       ORDER BY o.created_at DESC`
    );
    res.json(orders);
  } catch (err) {
    console.error('Get all orders error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── MARK ORDER AS DONE (admin) ───────────────────────────────
router.patch('/:id/done', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [orders] = await db.query(
      'SELECT * FROM orders WHERE id = ?',
      [req.params.id]
    );
    if (orders.length === 0)
      return res.status(404).json({ message: 'Order not found' });

    const order = orders[0];

    // Update order status to done
    await db.query(
      `UPDATE orders SET status = 'done' WHERE id = ?`,
      [req.params.id]
    );

    // Save in-app notification for customer
    await db.query(
      'INSERT INTO notifications (user_id, type, message) VALUES (?, ?, ?)',
      [order.user_id, 'food_ready', `Your order #${req.params.id} is ready! 🍽️`]
    );

    // Send live Socket.io notification to customer instantly
    io.to(`user_${order.user_id}`).emit('orderDone', {
      orderId: req.params.id,
      message: `Your order #${req.params.id} is ready!`
    });

    res.json({ message: 'Order marked as done' });
  } catch (err) {
    console.error('Mark done error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;