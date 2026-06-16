// server.js — Main entry point for the Lal Hotel backend
// Sets up Express, all routes, CORS, and Socket.io

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Create HTTP server (required for Socket.io to work alongside Express)
const httpServer = createServer(app);

// Set up Socket.io on the same HTTP server
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5173', // Vite frontend default port
    methods: ['GET', 'POST']
  }
});

// ─── Middleware ───────────────────────────────────────────────
app.use(cors({ origin: 'http://localhost:5173' })); // Allow frontend requests
app.use(express.json());                             // Parse JSON request bodies
app.use('/uploads', express.static('uploads'));      // Serve uploaded images publicly

// ─── Routes (we will add these one by one) ───────────────────
import authRoutes from './routes/auth.js';
import roomRoutes from './routes/rooms.js';
import bookingRoutes from './routes/bookings.js';
import menuRoutes from './routes/menu.js';
import orderRoutes from './routes/orders.js';
import reviewRoutes from './routes/reviews.js';
import loyaltyRoutes from './routes/loyalty.js';
import galleryRoutes from './routes/gallery.js';
import notificationRoutes from './routes/notifications.js';

app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/loyalty', loyaltyRoutes);
app.use('/api/gallery', galleryRoutes);
app.use('/api/notifications', notificationRoutes);

// ─── Socket.io ───────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);

  // Each customer joins a room named after their user ID
  // so we can send notifications to specific users
  socket.on('join', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined their notification room`);
  });

  socket.on('disconnect', () => {
    console.log(`❌ Client disconnected: ${socket.id}`);
  });
});

// Export io so other files (like routes) can emit events
export { io };

// ─── Test route ──────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: '🏨 Lal Hotel API is running' });
});

// ─── Start server ─────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});