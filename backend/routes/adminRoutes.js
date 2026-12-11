const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { adminOnly } = require('../middleware/adminMiddleware');

router.get('/overview', adminOnly, adminController.getOverview);
router.patch('/vendors/:id/verify', adminOnly, adminController.toggleVendorVerify);
router.patch('/packages/:id/toggle', adminOnly, adminController.togglePackageActive);

module.exports = router;
