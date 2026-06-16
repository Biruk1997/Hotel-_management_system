// rooms.js — Room CRUD routes
// GET    /api/rooms          — get all rooms (public)
// GET    /api/rooms/:id      — get one room with images (public)
// POST   /api/rooms          — add new room (admin only)
// PUT    /api/rooms/:id      — edit room (admin only)
// DELETE /api/rooms/:id      — delete room (admin only)

import express from 'express';
import multer from 'multer';
import path from 'path';
import db from '../db.js';
import verifyToken from '../middleware/verifyToken.js';
import verifyAdmin from '../middleware/verifyAdmin.js';

const router = express.Router();

// ─── Multer setup (handles image uploads) ─────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/rooms/'); // Save room images here
  },
  filename: (req, file, cb) => {
    // Unique filename: timestamp + original extension
    const ext = path.extname(file.originalname);
    cb(null, `room_${Date.now()}${ext}`);
  }
});

const upload = multer({ storage });

// ─── GET ALL ROOMS ────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const { floor, bed_type } = req.query; // Optional filters

    let query = `
      SELECT r.*, 
        (SELECT image_url FROM room_images WHERE room_id = r.id AND is_main = true LIMIT 1) AS main_image
      FROM rooms r WHERE 1=1
    `;
    const params = [];

    // Apply filters if provided
    if (floor) { query += ' AND r.floor_number = ?'; params.push(floor); }
    if (bed_type) { query += ' AND r.bed_type = ?'; params.push(bed_type); }

    query += ' ORDER BY r.floor_number, r.room_number';

    const [rooms] = await db.query(query, params);
    res.json(rooms);
  } catch (err) {
    console.error('Get rooms error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── GET ONE ROOM (with all images) ──────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const [rooms] = await db.query('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
    if (rooms.length === 0)
      return res.status(404).json({ message: 'Room not found' });

    // Get all images for this room
    const [images] = await db.query(
      'SELECT * FROM room_images WHERE room_id = ? ORDER BY is_main DESC',
      [req.params.id]
    );

    res.json({ ...rooms[0], images });
  } catch (err) {
    console.error('Get room error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── ADD ROOM (admin only) ────────────────────────────────────
router.post('/', verifyToken, verifyAdmin, upload.array('images', 10), async (req, res) => {
  const {
    name, name_am, description, description_am,
    floor_number, room_number, bed_type, num_beds,
    has_hot_shower, has_cold_shower, view_type,
    price_per_night, capacity
  } = req.body;

  try {
    // Insert room into database
    const [result] = await db.query(
      `INSERT INTO rooms 
        (name, name_am, description, description_am, floor_number, room_number,
         bed_type, num_beds, has_hot_shower, has_cold_shower, view_type, price_per_night, capacity)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, name_am, description, description_am, floor_number, room_number,
       bed_type, num_beds, has_hot_shower, has_cold_shower, view_type, price_per_night, capacity]
    );

    const roomId = result.insertId;

    // Save uploaded images to room_images table
    if (req.files && req.files.length > 0) {
      const imageValues = req.files.map((file, index) => [
        roomId,
        `uploads/rooms/${file.filename}`,
        index === 0 // First image is the main image
      ]);
      await db.query(
        'INSERT INTO room_images (room_id, image_url, is_main) VALUES ?',
        [imageValues]
      );
    }

    res.status(201).json({ message: 'Room added successfully', roomId });
  } catch (err) {
    console.error('Add room error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── EDIT ROOM (admin only) ───────────────────────────────────
router.put('/:id', verifyToken, verifyAdmin, upload.array('images', 10), async (req, res) => {
  const {
    name, name_am, description, description_am,
    floor_number, room_number, bed_type, num_beds,
    has_hot_shower, has_cold_shower, view_type,
    price_per_night, capacity, is_available
  } = req.body;

  try {
    await db.query(
      `UPDATE rooms SET
        name=?, name_am=?, description=?, description_am=?, floor_number=?,
        room_number=?, bed_type=?, num_beds=?, has_hot_shower=?, has_cold_shower=?,
        view_type=?, price_per_night=?, capacity=?, is_available=?
       WHERE id=?`,
      [name, name_am, description, description_am, floor_number, room_number,
       bed_type, num_beds, has_hot_shower, has_cold_shower, view_type,
       price_per_night, capacity, is_available, req.params.id]
    );

    // If new images uploaded, add them too
    if (req.files && req.files.length > 0) {
      const imageValues = req.files.map((file) => [
        req.params.id,
        `uploads/rooms/${file.filename}`,
        false // Not main by default when adding extra images
      ]);
      await db.query(
        'INSERT INTO room_images (room_id, image_url, is_main) VALUES ?',
        [imageValues]
      );
    }

    res.json({ message: 'Room updated successfully' });
  } catch (err) {
    console.error('Edit room error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ─── DELETE ROOM (admin only) ─────────────────────────────────
router.delete('/:id', verifyToken, verifyAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM rooms WHERE id = ?', [req.params.id]);
    // room_images deleted automatically due to ON DELETE CASCADE
    res.json({ message: 'Room deleted successfully' });
  } catch (err) {
    console.error('Delete room error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;