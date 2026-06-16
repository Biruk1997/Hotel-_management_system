// gallery.js — Hotel photo gallery routes
// GET    /api/gallery          — get all photos, optional filter by category (public)
// POST   /api/gallery          — upload a photo (admin)
// DELETE /api/gallery/:id      — delete a photo (admin)

import express from 'express';
import multer from 'multer';
import path from 'path';
import db from '../db.js';
import verifyToken from '../middleware/verifyToken.js';
import verifyAdmin from '../middleware/verifyAdmin.js';

const router = express.Router();

// ─── Multer setup for gallery images ──────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/gallery/');
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `gallery_${Date.now()}${ext}`);
  }
});

const upload = multer({ storage });

// ─── GET ALL GALLERY PHOTOS (public) ─────────────────────────
router.get('/', async (req, res) => {
  try {
    const { category } = req.query; // Optional filter: rooms, food, events, facilities

    let query = 'SELECT * FROM gallery_photos';
    const params = [];

    if (category) {
      query += ' WHERE category = ?';
      params.push(category);
    }

    query += ' ORDER BY created_at DESC';

    const [photos] = await db.query(query, params);
    res.json(photos);
  } catch (err) {
    console.error('Get gallery error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── UPLOAD PHOTO (admin) ─────────────────────────────────────
router.post('/', verifyToken, verifyAdmin, upload.single('image'), async (req, res) => {
  const { category, caption, caption_am } = req.body;

  if (!req.file)
    return res.status(400).json({ message: 'No image uploaded' });

  if (!category)
    return res.status(400).json({ message: 'Category is required' });

  try {
    await db.query(
      `INSERT INTO gallery_photos (category, image_url, caption, caption_am)
       VALUES (?, ?, ?, ?)`,
      [category, `uploads/gallery/${req.file.filename}`, caption || null, caption_am || null]
    );
    res.status(201).json({ message: 'Photo uploaded successfully' });
  } catch (err) {
    console.error('Upload photo error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── DELETE PHOTO (admin) ─────────────────────────────────────
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    const [photos] = await db.query(
      'SELECT id FROM gallery_photos WHERE id = ?',
      [req.params.id]
    );
    if (photos.length === 0)
      return res.status(404).json({ message: 'Photo not found' });

    await db.query('DELETE FROM gallery_photos WHERE id = ?', [req.params.id]);
    res.json({ message: 'Photo deleted successfully' });
  } catch (err) {
    console.error('Delete photo error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;