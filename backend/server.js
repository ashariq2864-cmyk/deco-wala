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

app.get('/api/seed-demo', async (req, res) => {
  try {
    const mysql = require('mysql2/promise');
    const c = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'deco_wala',
      ssl: { rejectUnauthorized: false }
    });

    const [existing] = await c.query('SELECT COUNT(*) AS cnt FROM packages');
    if (existing[0].cnt > 0) {
      await c.end();
      return res.json({ success: true, message: 'Demo packages already seeded!', count: existing[0].cnt });
    }

    await c.query(`
      INSERT INTO vendors (business_name, owner_name, email, phone, password_hash, city, service_areas, bio, is_verified, rating_avg) VALUES
      ('Royal Balloon & Floral Studio', 'Rohan Verma', 'rohan@royaldecor.in', '9835011221', '$2b$10$demoHashValue123456789012345678901234567890', 'Patna', 'Kankarbagh, Boring Road, Bailey Road, Fraser Road', 'Specialist in custom balloon arches, ring backdrops, and home surprise setups across Patna.', TRUE, 4.8),
      ('Utsav Mandap & Events', 'Ananya Sen', 'ananya@utsavkolkata.in', '9830044552', '$2b$10$demoHashValue123456789012345678901234567890', 'Kolkata', 'Salt Lake, New Town, Kalyani, Park Street', 'Premium floral mandaps, Haldi/Mehendi stages, and corporate event production across Kolkata & Nadia.', TRUE, 4.9),
      ('Luxe Celebrations Delhi', 'Kabir Malhotra', 'kabir@luxedecor.in', '9811077883', '$2b$10$demoHashValue123456789012345678901234567890', 'Delhi', 'Connaught Place, Hauz Khas, Saket, Gurgaon', 'Romantic hotel room surprises, candlelight proposals, and flagship store launch decor.', TRUE, 4.7)
    `);

    const [vRows] = await c.query('SELECT vendor_id, city FROM vendors ORDER BY vendor_id ASC');
    const vPatna = vRows.find(v => v.city === 'Patna')?.vendor_id || vRows[0].vendor_id;
    const vKolkata = vRows.find(v => v.city === 'Kolkata')?.vendor_id || vRows[0].vendor_id;
    const vDelhi = vRows.find(v => v.city === 'Delhi')?.vendor_id || vRows[0].vendor_id;

    await c.query(`
      INSERT INTO packages (vendor_id, category_id, title, description, base_price, setup_duration_mins, inclusions, cover_image_url, is_active) VALUES
      (?, 1, 'Pastel Ring Backdrop & Neon Birthday Setup', 'Elegant metallic and pastel balloon ring arch with warm LED Happy Birthday neon signage for home or banquet celebrations.', 3499.00, 90, '200 Pastel & Chrome Balloons, 6ft Metal Ring Stand, LED Neon Sign, Fairy Lights, Cake Table Drapes', 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80', TRUE),
      (?, 1, 'Kids Jungle Safari Theme Balloon Arch', 'Vibrant green and gold organic balloon garland with life-size animal foil cutouts and custom age marquee.', 4999.00, 120, '250 Organic Balloons, 5 Animal Cutouts, Backdrop Curtain, Theme Props, On-site Setup', 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?w=800&q=80', TRUE),
      (?, 2, 'Marigold & Brass Urli Haldi Stage', 'Traditional yellow and orange marigold floral backdrop paired with brass urlis, drapes, and cushioned seating.', 11999.00, 180, 'Fresh Marigold & Jasmine Strings, 10x8ft Drape Frame, 4 Brass Urlis, Floral Jhula/Seating, Warm Uplights', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=800&q=80', TRUE),
      (?, 3, 'Corporate Annual Day & Launch Stage Decor', 'Clean truss backdrop with floral podium arrangement, LED wash lighting, and welcome entrance arch.', 14999.00, 180, '12x8ft Flex & Truss Frame, Podium Flower Arrangement, 6 LED Par Lights, Entrance Balloon Columns', 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80', TRUE),
      (?, 4, 'Candlelight Rose Petal Hotel Room Surprise', 'Romantic anniversary or proposal room transformation with heart-shaped rose petal bed art, helium ceiling balloons, and fairy lights.', 2999.00, 75, '500 Fresh Rose Petals, 40 Ceiling Balloons with Ribbons, LED Tea-Light Candles, Marry Me / Love Foil Letters', 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=800&q=80', TRUE),
      (?, 5, 'Grand Store Inauguration Flower & Ribbon Decor', 'Full storefront fresh marigold and orchid entrance gate with ceremonial red ribbon cutting stand.', 5499.00, 90, 'Main Gate Flower Arch, 2 Side Pillar Garlands, Brass Ribbon Stand & Scissors, Welcome Rangoli Props', 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=800&q=80', TRUE)
    `, [vPatna, vPatna, vKolkata, vKolkata, vDelhi, vDelhi]);

    await c.end();
    res.json({ success: true, message: 'Seeded 3 verified vendors and 6 decoration packages!' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
