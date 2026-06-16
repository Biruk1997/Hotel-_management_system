// menu.js — Menu item routes
// GET    /api/menu                — get all menu items grouped by category (public)
// GET    /api/menu/:id            — get one menu item (public)
// POST   /api/menu/categories     — add category (admin)
// GET    /api/menu/categories     — get all categories (public)
// POST   /api/menu                — add menu item (admin)
// PUT    /api/menu/:id            — edit menu item (admin)
// DELETE /api/menu/:id            — delete menu item (admin)

import express from 'express';
import multer from 'multer';
import path from 'path';
import db from '../db.js';
import verifyToken from '../middleware/verifyToken.js';
import verifyAdmin from '../middleware/verifyAdmin.js';

const router = express.Router();

// ─── Multer setup for food images ─────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/menu/');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `menu_${Date.now()}${ext}`);
  }
});

const upload = multer({ storage });

// ─── GET ALL CATEGORIES ───────────────────────────────────────
router.get('/categories', async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM menu_categories');
    res.json(categories);
  } catch (err) {
    console.error('Get categories error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── ADD CATEGORY (admin) ─────────────────────────────────────
router.post('/categories', verifyToken, verifyAdmin, async (req, res) => {
  const { name, name_am } = req.body;
  try {
    await db.query(
      'INSERT INTO menu_categories (name, name_am) VALUES (?, ?)',
      [name, name_am]
    );
    res.status(201).json({ message: 'Category added successfully' });
  } catch (err) {
    console.error('Add category error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET ALL MENU ITEMS (grouped by category) ─────────────────
router.get('/', async (req, res) => {
  try {
    const [categories] = await db.query('SELECT * FROM menu_categories');
    const [items] = await db.query(
      'SELECT * FROM menu_items ORDER BY category_id'
    );

    // Group items under their category
    const menu = categories.map(cat => ({
      ...cat,
      items: items.filter(item => item.category_id === cat.id)
    }));

    res.json(menu);
  } catch (err) {
    console.error('Get menu error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET ONE MENU ITEM ────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [items] = await db.query(
      'SELECT * FROM menu_items WHERE id = ?',
      [req.params.id]
    );
    if (items.length === 0)
      return res.status(404).json({ message: 'Item not found' });

    res.json(items[0]);
  } catch (err) {
    console.error('Get menu item error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── ADD MENU ITEM (admin) ────────────────────────────────────
router.post('/', verifyToken, verifyAdmin, upload.single('image'), async (req, res) => {
  const { category_id, name, name_am, description, description_am, price } = req.body;
  const image_url = req.file ? `uploads/menu/${req.file.filename}` : null;

  try {
    await db.query(
      `INSERT INTO menu_items 
        (category_id, name, name_am, description, description_am, price, image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [category_id, name, name_am, description, description_am, price, image_url]
    );
    res.status(201).json({ message: 'Menu item added successfully' });
  } catch (err) {
    console.error('Add menu item error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── EDIT MENU ITEM (admin) ───────────────────────────────────
router.put('/:id', verifyToken, verifyAdmin, upload.single('image'), async (req, res) => {
  const { category_id, name, name_am, description, description_am, price, is_available } = req.body;
  const image_url = req.file ? `uploads/menu/${req.file.filename}` : null;

  try {
    // Only update image if a new one was uploaded
    if (image_url) {
      await db.query(
        `UPDATE menu_items SET
          category_id=?, name=?, name_am=?, description=?, description_am=?,
          price=?, is_available=?, image_url=?
         WHERE id=?`,
        [category_id, name, name_am, description, description_am,
         price, is_available, image_url, req.params.id]
      );
    } else {
      await db.query(
        `UPDATE menu_items SET
          category_id=?, name=?, name_am=?, description=?, description_am=?,
          price=?, is_available=?
         WHERE id=?`,
        [category_id, name, name_am, description, description_am,
         price, is_available, req.params.id]
      );
    }
    res.json({ message: 'Menu item updated successfully' });
  } catch (err) {
    console.error('Edit menu item error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── DELETE MENU ITEM (admin) ─────────────────────────────────
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
    res.json({ message: 'Menu item deleted successfully' });
  } catch (err) {
    console.error('Delete menu item error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;