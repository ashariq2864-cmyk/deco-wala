const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { protect, vendorOnly } = require('../middleware/authMiddleware');

router.post('/', protect, bookingController.createBooking);
router.get('/my', protect, bookingController.getCustomerBookings);
router.get('/vendor', protect, vendorOnly, bookingController.getVendorBookings);
router.patch('/:id/status', protect, vendorOnly, bookingController.updateBookingStatus);

module.exports = router;
