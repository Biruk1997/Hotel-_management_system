// verifyToken.js — Checks if the user is logged in
// Add this to any route that requires authentication

import jwt from 'jsonwebtoken';

const verifyToken = (req, res, next) => {
  // Get token from request header
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer <token>"

  if (!token)
    return res.status(401).json({ message: 'Access denied. No token provided.' });

  try {
    // Verify token is valid and not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // Attach user info (id, role) to request
    next();             // Move on to the actual route handler
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token.' });
  }
};

export default verifyToken;