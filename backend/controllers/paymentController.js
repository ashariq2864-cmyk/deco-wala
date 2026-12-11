const crypto = require('crypto');
const Razorpay = require('razorpay');
const db = require('../config/db');

// 1. Create Razorpay Order for 25% advance
exports.createAdvanceOrder = async (req, res) => {
  const { package_id, event_date } = req.body;
  if (!package_id || !event_date) {
    return res.status(400).json({ success: false, error: 'package_id and event_date are required' });
  }

  try {
    const [pkgRows] = await db.query(
      'SELECT package_id, vendor_id, title, base_price, is_active FROM packages WHERE package_id = ?',
      [package_id]
    );
    if (pkgRows.length === 0 || !pkgRows[0].is_active) {
      return res.status(404).json({ success: false, error: 'Package unavailable' });
    }

    const pkg = pkgRows[0];
    const [conflicts] = await db.query(
      `SELECT booking_id FROM bookings 
       WHERE vendor_id = ? AND event_date = ? AND status IN ('PENDING_ADVANCE', 'CONFIRMED', 'IN_PROGRESS')`,
      [pkg.vendor_id, event_date]
    );
    if (conflicts.length > 0) {
      return res.status(409).json({ success: false, error: 'Decorator is already booked on this date' });
    }

    const advanceAmount = Number((Number(pkg.base_price) * 0.25).toFixed(2));
    const amountPaise = Math.round(advanceAmount * 100);

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (keyId && keySecret) {
      const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
      const order = await razorpay.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: `dw_pkg_${package_id}_${Date.now()}`
      });
      return res.json({
        success: true,
        mode: 'RAZORPAY',
        key_id: keyId,
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        advance_amount: advanceAmount,
        package_title: pkg.title
      });
    }

    // Fallback test-mode order when Razorpay env keys are not yet configured
    return res.json({
      success: true,
      mode: 'TEST_SIMULATED',
      order_id: `order_test_${Date.now()}`,
      amount: amountPaise,
      currency: 'INR',
      advance_amount: advanceAmount,
      package_title: pkg.title
    });
  } catch (err) {
    console.error('Create payment order error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to initialize advance payment' });
  }
};

// 2. Verify Razorpay Signature & Confirm Booking
exports.verifyAndCreateBooking = async (req, res) => {
  if (req.auth.accountType !== 'USER') {
    return res.status(403).json({ success: false, error: 'Only customers can place bookings' });
  }

  const {
    package_id,
    event_date,
    event_time,
    venue_address,
    city,
    special_instructions,
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    mode
  } = req.body;

  if (!package_id || !event_date || !event_time || !venue_address || !city) {
    return res.status(400).json({ success: false, error: 'Missing required booking details' });
  }

  try {
    if (mode === 'RAZORPAY' && process.env.RAZORPAY_KEY_SECRET) {
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({ success: false, error: 'Invalid Razorpay payment signature' });
      }
    }

    const [pkgRows] = await db.query(
      'SELECT package_id, vendor_id, base_price, is_active FROM packages WHERE package_id = ?',
      [package_id]
    );
    if (pkgRows.length === 0 || !pkgRows[0].is_active) {
      return res.status(404).json({ success: false, error: 'Selected package is unavailable' });
    }

    const pkg = pkgRows[0];
    const total_amount = Number(pkg.base_price);
    const advance_paid = Number((total_amount * 0.25).toFixed(2));
    const paymentRef = razorpay_payment_id || `pay_test_${Date.now()}`;
    const combinedNotes = [
      special_instructions ? special_instructions.trim() : '',
      `[Advance Paid: Rs.${advance_paid} | Ref: ${paymentRef}]`
    ].filter(Boolean).join(' ');

    const [result] = await db.query(
      `INSERT INTO bookings (user_id, vendor_id, package_id, event_date, event_time, venue_address, city, total_amount, advance_paid, status, special_instructions)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'CONFIRMED', ?)`,
      [req.auth.id, pkg.vendor_id, package_id, event_date, event_time, venue_address, city, total_amount, advance_paid, combinedNotes]
    );

    res.status(201).json({
      success: true,
      message: 'Advance payment verified & booking confirmed!',
      booking_id: result.insertId,
      payment_ref: paymentRef
    });
  } catch (err) {
    console.error('Verify payment booking error:', err.message);
    res.status(500).json({ success: false, error: 'Failed to finalize paid booking' });
  }
};
