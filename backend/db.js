// db.js — MySQL connection pool
// Exported as a promise-based pool so all routes can use async/await

import mysql from 'mysql2';
import dotenv from 'dotenv';

dotenv.config();

// Create a pool instead of a single connection
// Pool automatically manages multiple simultaneous database requests
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,  // max 10 parallel connections
  queueLimit: 0
});

// Export as promise-based so we can use await in routes
export default pool.promise();