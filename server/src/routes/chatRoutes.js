const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, chatController.sendChatMessage);
router.get('/conversations', protect, chatController.getConversations);
router.get('/conversations/:id', protect, chatController.getConversationById);
router.delete('/conversations/:id', protect, chatController.deleteConversation);
router.post('/feedback', protect, chatController.submitFeedback);

module.exports = router;
