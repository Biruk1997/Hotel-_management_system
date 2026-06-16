// verifyAdmin.js — Checks if the logged-in user is an admin
// Always use AFTER verifyToken middleware

const verifyAdmin = (req, res, next) => {
  // req.user is set by verifyToken middleware
  if (req.user.role !== 'admin')
    return res.status(403).json({ message: 'Access denied. Admins only.' });

  next(); // User is admin — continue to route handler
};

export default verifyAdmin;