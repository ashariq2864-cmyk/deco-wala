const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');

router.post('/create-order', protect, paymentController.createAdvanceOrder);
router.post('/verify', protect, paymentController.verifyAndCreateBooking);

module.exports = router;
