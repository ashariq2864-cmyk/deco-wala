const express = require('express');
const router = express.Router();
const packageController = require('../controllers/packageController');
const { protect, vendorOnly } = require('../middleware/authMiddleware');

router.get('/', packageController.getPackages);
router.get('/vendor/my', protect, vendorOnly, packageController.getVendorPackages);
router.get('/:id', packageController.getPackageById);
router.post('/', protect, vendorOnly, packageController.createPackage);

module.exports = router;
