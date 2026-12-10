const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Deco Wala API is running' });
});

// Routes
app.use('/api/auth', authRoutes);

// Fetch all decoration categories from MySQL
app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY category_id ASC');
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    console.error('Database error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch categories' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
