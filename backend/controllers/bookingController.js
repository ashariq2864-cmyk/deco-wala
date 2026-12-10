const db = require('../config/db');

// 1. Customer creates a new booking (with double-booking check)
exports.createBooking = async (req, res) => {
  if (req.auth.accountType !== 'USER') {
    return res.status(403).json({ success: false, error: 'Only customers can place bookings' });
  }

  const user_id = req.auth.id;
  const { package_id, event_date, event_time, venue_address, city, special_instructions } = req.body;

  if (!package_id || !event_date || !event_time || !venue_address || !city) {
    return res.status(400).json({ success: false, error: 'package_id, event_date, event_time, venue_address, and city are required' });
  }

  try {
    // Fetch package & vendor details
    const [pkgRows] = await db.query(
      'SELECT package_id, vendor_id, base_price, is_active FROM packages WHERE package_id = ?',
      [package_id]
    );
    if (pkgRows.length === 0 || !pkgRows[0].is_active) {
      return res.status(404).json({ success: false, error: 'Selected package is unavailable' });
    }

    const pkg = pkgRows[0];

    // Prevent double-booking the same vendor on the same date
    const [conflicts] = await db.query(
      `SELECT booking_id FROM bookings 
       WHERE vendor_id = ? AND event_date = ? AND status IN ('PENDING_ADVANCE', 'CONFIRMED', 'IN_PROGRESS')`,
      [pkg.vendor_id, event_date]
    );
    if (conflicts.length > 0) {
      return res.status(409).json({
        success: false,
        error: 'This decorator is already booked on the selected date. Please choose another date or decorator.'
      });
    }

    const total_amount = Number(pkg.base_price);
    const advance_paid = Number((total_amount * 0.25).toFixed(2)); // 25% booking token

    const [result] = await db.query(
      `INSERT INTO bookings (user_id, vendor_id, package_id, event_date, event_time, venue_address, city, total_amount, advance_paid, status, special_instructions)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?)`,
      [user_id, pkg.vendor_id, package_id, event_date, event_time, venue_address, city, total_amount, advance_paid, special_instructions || '']
    );

    res.status(201).json({
      success: true,
      message: 'Booking confirmed!',
      booking: {
        booking_id: result.insertId,
        package_id,
        vendor_id: pkg.vendor_id,
        event_date,
        event_time,
        total_amount,
        advance_paid,
        remaining_balance: Number((total_amount - advance_paid).toFixed(2)),
        status: 'CONFIRMED'
      }
    });
  } catch (err) {
    console.error('Create booking error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to create booking' });
  }
};

// 2. Customer views their own bookings
exports.getCustomerBookings = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT b.*, p.title AS package_title, p.cover_image_url, v.business_name, v.phone AS vendor_phone
       FROM bookings b
       JOIN packages p ON b.package_id = p.package_id
       JOIN vendors v ON b.vendor_id = v.vendor_id
       WHERE b.user_id = ?
       ORDER BY b.event_date DESC`,
      [req.auth.id]
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    console.error('Customer bookings error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch your bookings' });
  }
};

// 3. Vendor views incoming bookings
exports.getVendorBookings = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT b.*, p.title AS package_title, u.full_name AS customer_name, u.phone AS customer_phone
       FROM bookings b
       JOIN packages p ON b.package_id = p.package_id
       JOIN users u ON b.user_id = u.user_id
       WHERE b.vendor_id = ?
       ORDER BY b.event_date ASC`,
      [req.auth.id]
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    console.error('Vendor bookings error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch vendor bookings' });
  }
};

// 4. Vendor updates booking status
exports.updateBookingStatus = async (req, res) => {
  const { status } = req.body;
  const allowed = ['CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ success: false, error: 'Invalid booking status' });
  }

  try {
    const [result] = await db.query(
      'UPDATE bookings SET status = ? WHERE booking_id = ? AND vendor_id = ?',
      [status, req.params.id, req.auth.id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, error: 'Booking not found for this vendor' });
    }
    res.json({ success: true, message: `Booking status updated to ${status}` });
  } catch (err) {
    console.error('Update status error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to update booking status' });
  }
};
