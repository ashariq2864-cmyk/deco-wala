const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const packageRoutes = require('./routes/packageRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Deco Wala API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/packages', packageRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);

app.get('/api/categories', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY category_id ASC');
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    console.error('Database error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch categories' });
  }
});

app.get('/api/init-db', async (req, res) => {
  try {
    const fs = require('fs');
    const mysql = require('mysql2/promise');
    const c = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl: { rejectUnauthorized: false }
    });
    const raw = fs.readFileSync('schema.sql', 'utf8').replace(/\r/g, '');
    const statements = raw
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n')
      .split(';')
      .map(s => s.trim())
      .filter(Boolean);
    for (const stmt of statements) {
      await c.query(stmt);
    }
    await c.end();
    res.json({ success: true, message: 'Aiven database seeded!', count: statements.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
    const sql = fs.readFileSync('schema.sql', 'utf8').replace(/\r\n/g, '\n').replace(/^--.*$/gm, ''); await c.query(sql);
    await c.end();
    res.json({ success: true, message: 'Aiven database seeded!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.get('/api/init-db', async (req, res) => {
  try {
    const fs = require('fs');
    const mysql = require('mysql2/promise');
    const c = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl: { rejectUnauthorized: false }
    });
    const raw = fs.readFileSync('schema.sql', 'utf8').replace(/\r/g, '');
    const statements = raw
      .split('\n')
      .filter(line => !line.trim().startsWith('--'))
      .join('\n')
      .split(';')
      .map(s => s.trim())
      .filter(Boolean);
    for (const stmt of statements) {
      await c.query(stmt);
    }
    await c.end();
    res.json({ success: true, message: 'Aiven database seeded!', count: statements.length });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});
    const sql = fs.readFileSync('schema.sql', 'utf8').replace(/\r\n/g, '\n').replace(/^--.*$/gm, ''); await c.query(sql);
    await c.end();
    res.json({ success: true, message: 'Aiven database seeded!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});




