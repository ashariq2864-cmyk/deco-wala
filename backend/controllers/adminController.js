const db = require('../config/db');

// 1. Marketplace KPIs, Vendors, Packages & Recent Bookings
exports.getOverview = async (req, res) => {
  try {
    const [[stats]] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users) AS total_users,
        (SELECT COUNT(*) FROM vendors) AS total_vendors,
        (SELECT COUNT(*) FROM vendors WHERE is_verified = TRUE) AS verified_vendors,
        (SELECT COUNT(*) FROM packages WHERE is_active = TRUE) AS active_packages,
        (SELECT COUNT(*) FROM bookings) AS total_bookings,
        (SELECT COALESCE(SUM(advance_paid), 0) FROM bookings WHERE status IN ('CONFIRMED', 'IN_PROGRESS', 'COMPLETED')) AS total_advance_collected,
        (SELECT COALESCE(SUM(total_amount), 0) FROM bookings WHERE status IN ('CONFIRMED', 'IN_PROGRESS', 'COMPLETED')) AS gross_booking_value
    `);

    const [vendors] = await db.query(`
      SELECT v.vendor_id, v.business_name, v.owner_name, v.email, v.phone, v.city, v.is_verified, v.rating_avg, v.created_at,
             (SELECT COUNT(*) FROM packages p WHERE p.vendor_id = v.vendor_id) AS package_count
      FROM vendors v
      ORDER BY v.is_verified ASC, v.created_at DESC
    `);

    const [packages] = await db.query(`
      SELECT p.package_id, p.title, p.base_price, p.is_active, v.business_name, v.city, c.name AS category_name
      FROM packages p
      JOIN vendors v ON p.vendor_id = v.vendor_id
      LEFT JOIN categories c ON p.category_id = c.category_id
      ORDER BY p.package_id DESC
    `);

    const [bookings] = await db.query(`
      SELECT b.booking_id, b.event_date, b.city, b.total_amount, b.advance_paid, b.status,
             u.full_name AS customer_name, v.business_name, p.title AS package_title
      FROM bookings b
      JOIN users u ON b.user_id = u.user_id
      JOIN vendors v ON b.vendor_id = v.vendor_id
      JOIN packages p ON b.package_id = p.package_id
      ORDER BY b.booking_id DESC
      LIMIT 25
    `);

    res.json({ success: true, data: { stats, vendors, packages, bookings } });
  } catch (err) {
    console.error('Admin overview error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to load admin overview' });
  }
};

// 2. Toggle Vendor Verification Badge
exports.toggleVendorVerify = async (req, res) => {
  const vendorId = Number(req.params.id);
  try {
    await db.query('UPDATE vendors SET is_verified = NOT is_verified WHERE vendor_id = ?', [vendorId]);
    const [rows] = await db.query('SELECT vendor_id, is_verified FROM vendors WHERE vendor_id = ?', [vendorId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Vendor not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('Toggle vendor verify error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to update vendor verification' });
  }
};

// 3. Toggle Package Active Visibility
exports.togglePackageActive = async (req, res) => {
  const packageId = Number(req.params.id);
  try {
    await db.query('UPDATE packages SET is_active = NOT is_active WHERE package_id = ?', [packageId]);
    const [rows] = await db.query('SELECT package_id, is_active FROM packages WHERE package_id = ?', [packageId]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Package not found' });
    }
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    console.error('Toggle package active error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to update package status' });
  }
};
