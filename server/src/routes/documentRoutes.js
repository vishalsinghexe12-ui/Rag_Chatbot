const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin } = require('../middleware/adminMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public/student can read documents metadata, only Admin can upload/modify/delete
router.get('/', protect, documentController.list);
router.get('/:id', protect, documentController.getById);

// Admin-only document management
router.post('/upload', protect, requireAdmin, upload.single('file'), documentController.upload);
router.put('/:id', protect, requireAdmin, documentController.update);
router.delete('/:id', protect, requireAdmin, documentController.remove);
router.post('/:id/reprocess', protect, requireAdmin, documentController.reprocess);

module.exports = router;
