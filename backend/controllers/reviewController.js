const db = require('../config/db');

// 1. Customer submits a review for a COMPLETED booking & updates vendor rating_avg
exports.createReview = async (req, res) => {
  if (req.auth.accountType !== 'USER') {
    return res.status(403).json({ success: false, error: 'Only customers can leave reviews' });
  }

  const user_id = req.auth.id;
  const { booking_id, rating, comment, setup_photo_url } = req.body;

  if (!booking_id || !rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, error: 'Valid booking_id and rating (1-5) are required' });
  }

  try {
    // Verify booking belongs to user and is COMPLETED
    const [bookings] = await db.query(
      'SELECT booking_id, vendor_id, status FROM bookings WHERE booking_id = ? AND user_id = ?',
      [booking_id, user_id]
    );
    if (bookings.length === 0) {
      return res.status(404).json({ success: false, error: 'Booking not found' });
    }
    if (bookings[0].status !== 'COMPLETED') {
      return res.status(400).json({ success: false, error: 'You can only review completed decorations' });
    }

    const vendor_id = bookings[0].vendor_id;

    // Insert review
    const [result] = await db.query(
      'INSERT INTO reviews (booking_id, user_id, vendor_id, rating, comment, setup_photo_url) VALUES (?, ?, ?, ?, ?, ?)',
      [booking_id, user_id, vendor_id, rating, comment || '', setup_photo_url || null]
    );

    // Recalculate and update vendor average rating
    await db.query(
      `UPDATE vendors 
       SET rating_avg = (SELECT ROUND(AVG(rating), 1) FROM reviews WHERE vendor_id = ?) 
       WHERE vendor_id = ?`,
      [vendor_id, vendor_id]
    );

    res.status(201).json({
      success: true,
      message: 'Review submitted and vendor rating updated!',
      review_id: result.insertId
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ success: false, error: 'You have already reviewed this booking' });
    }
    console.error('Create review error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to submit review' });
  }
};

// 2. Get all public reviews for a specific vendor
exports.getVendorReviews = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT r.*, u.full_name AS customer_name
       FROM reviews r
       JOIN users u ON r.user_id = u.user_id
       WHERE r.vendor_id = ?
       ORDER BY r.created_at DESC`,
      [req.params.vendorId]
    );
    res.json({ success: true, count: rows.length, data: rows });
  } catch (err) {
    console.error('Fetch reviews error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to fetch reviews' });
  }
};
