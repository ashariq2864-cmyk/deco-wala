const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// 1. Register Customer
exports.registerUser = async (req, res) => {
  const { full_name, email, phone, password, city } = req.body;
  if (!full_name || !email || !phone || !password || !city) {
    return res.status(400).json({ success: false, error: 'All fields are required' });
  }

  try {
    const [existing] = await db.query(
      'SELECT user_id FROM users WHERE email = ? OR phone = ?',
      [email, phone]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, error: 'Email or phone already registered' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      'INSERT INTO users (full_name, email, phone, password_hash, city) VALUES (?, ?, ?, ?, ?)',
      [full_name, email, phone, password_hash, city]
    );

    const token = generateToken({ id: result.insertId, accountType: 'USER', role: 'CUSTOMER' });
    res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      token,
      user: { user_id: result.insertId, full_name, email, phone, city, role: 'CUSTOMER' }
    });
  } catch (err) {
    console.error('Register user error:', err.message);
    res.status(500).json({ success: false, error: 'Server error during registration' });
  }
};

// 2. Register Vendor (Decorator)
exports.registerVendor = async (req, res) => {
  const { business_name, owner_name, email, phone, password, city, service_areas, bio } = req.body;
  if (!business_name || !owner_name || !email || !phone || !password || !city) {
    return res.status(400).json({ success: false, error: 'Required vendor fields are missing' });
  }

  try {
    const [existing] = await db.query(
      'SELECT vendor_id FROM vendors WHERE email = ? OR phone = ?',
      [email, phone]
    );
    if (existing.length > 0) {
      return res.status(409).json({ success: false, error: 'Vendor email or phone already registered' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const [result] = await db.query(
      `INSERT INTO vendors (business_name, owner_name, email, phone, password_hash, city, service_areas, bio)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [business_name, owner_name, email, phone, password_hash, city, service_areas || city, bio || '']
    );

    const token = generateToken({ id: result.insertId, accountType: 'VENDOR', role: 'VENDOR' });
    res.status(201).json({
      success: true,
      message: 'Vendor registered successfully',
      token,
      vendor: { vendor_id: result.insertId, business_name, owner_name, email, phone, city }
    });
  } catch (err) {
    console.error('Register vendor error:', err.message);
    res.status(500).json({ success: false, error: 'Server error during vendor registration' });
  }
};

// 3. Unified Login (Customer or Vendor)
exports.login = async (req, res) => {
  const { email, password, accountType } = req.body; // accountType: 'USER' or 'VENDOR'
  if (!email || !password || !accountType) {
    return res.status(400).json({ success: false, error: 'Email, password, and accountType (USER/VENDOR) are required' });
  }

  try {
    if (accountType === 'VENDOR') {
      const [rows] = await db.query('SELECT * FROM vendors WHERE email = ?', [email]);
      if (rows.length === 0) return res.status(401).json({ success: false, error: 'Invalid credentials' });

      const vendor = rows[0];
      const isMatch = await bcrypt.compare(password, vendor.password_hash);
      if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid credentials' });

      const token = generateToken({ id: vendor.vendor_id, accountType: 'VENDOR', role: 'VENDOR' });
      return res.json({
        success: true,
        token,
        accountType: 'VENDOR',
        profile: {
          vendor_id: vendor.vendor_id,
          business_name: vendor.business_name,
          owner_name: vendor.owner_name,
          email: vendor.email,
          city: vendor.city,
          is_verified: vendor.is_verified
        }
      });
    } else {
      const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
      if (rows.length === 0) return res.status(401).json({ success: false, error: 'Invalid credentials' });

      const user = rows[0];
      const isMatch = await bcrypt.compare(password, user.password_hash);
      if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid credentials' });

      const token = generateToken({ id: user.user_id, accountType: 'USER', role: user.role });
      return res.json({
        success: true,
        token,
        accountType: 'USER',
        profile: {
          user_id: user.user_id,
          full_name: user.full_name,
          email: user.email,
          city: user.city,
          role: user.role
        }
      });
    }
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ success: false, error: 'Server error during login' });
  }
};
