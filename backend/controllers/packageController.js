const db = require('../config/db');

// 1. Vendor creates a new decoration package (Protected: Vendor only)
exports.createPackage = async (req, res) => {
  const vendor_id = req.auth.id;
  const { category_id, title, description, base_price, setup_duration_mins, inclusions, cover_image_url } = req.body;

  if (!category_id || !title || !base_price) {
    return res.status(400).json({ success: false, error: 'category_id, title, and base_price are required' });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO packages (vendor_id, category_id, title, description, base_price, setup_duration_mins, inclusions, cover_image_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        vendor_id,
        category_id,
        title,
        description || '',
        base_price,
        setup_duration_mins || 120,
        inclusions || '',
        cover_image_url || 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800'
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Decoration package created successfully',
      package_id: result.insertId
    });
  } catch (err) {
    console.error('Create package error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to create package' });
  }
};

// 2. Public search & filter packages (city, category slug, maxPrice)
exports.getPackages = async (req, res) => {
  const { city, category, maxPrice } = req.query;

  let query = `
    SELECT 
      p.package_id, p.title, p.description, p.base_price, p.setup_duration_mins,
      p.inclusions, p.cover_image_url, p.created_at,
      c.name AS category_name, c.slug AS category_slug,
      v.vendor_id, v.business_name, v.city, v.service_areas, v.rating_avg, v.is_verified
    FROM packages p
    JOIN vendors v ON p.vendor_id = v.vendor_id
    JOIN categories c ON p.category_id = c.category_id
    WHERE p.is_active = TRUE
  `;
  const params = [];

  if (city) {
    query += ' AND LOWER(v.city) = LOWER(?)';
    params.push(city);
  }
  if (category) {
    query += ' AND c.slug = ?';
    params.push(category);
  }
  if (maxPrice) {
    query += ' AND p.base_price <= ?';
    params.push(Number(maxPrice));
  }

  query += ' ORDER BY p.created_at DESC';

  try {
    const [rows] = await db.query(query, params);
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    console.error('Fetch packages error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch packages' });
  }
};

// 3. Get single package details by ID
exports.getPackageById = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, c.name AS category_name, v.business_name, v.owner_name, v.city, v.service_areas, v.rating_avg, v.is_verified
       FROM packages p
       JOIN vendors v ON p.vendor_id = v.vendor_id
       JOIN categories c ON p.category_id = c.category_id
       WHERE p.package_id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, error: 'Package not found' });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('Get package error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch package details' });
  }
};

// 4. Vendor fetches their own packages
exports.getVendorPackages = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, c.name AS category_name
       FROM packages p
       JOIN categories c ON p.category_id = c.category_id
       WHERE p.vendor_id = ?
       ORDER BY p.created_at DESC`,
      [req.auth.id]
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    console.error('Vendor packages error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch vendor packages' });
  }
};
