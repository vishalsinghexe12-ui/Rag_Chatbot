const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const documentController = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');

// All admin routes require authentication and admin role
router.use(protect, requireAdmin);

router.get('/dashboard', adminController.getDashboardStats);
router.get('/analytics', adminController.getAnalytics);
router.get('/documents', documentController.list);
router.get('/users', adminController.getUsers);

module.exports = router;
