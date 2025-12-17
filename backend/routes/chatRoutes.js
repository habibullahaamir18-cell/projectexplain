const express = require('express');
const { getMessages, getMessageById, getUsers, getUnreadCounts, markMessagesRead, getConversations, deleteConversation, getConversationsForAdmin, getMessagesForAdmin, getUsersForAdmin } = require('../controllers/chatController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/users', protect, getUsers);
router.get('/conversations', protect, getConversations);
router.get('/unread', protect, getUnreadCounts);
router.put('/read/:senderId', protect, markMessagesRead);
router.get('/:userId', protect, getMessages);
router.get('/message/:id', protect, getMessageById);
router.delete('/conversation/:otherUserId', protect, deleteConversation);

// Admin Routes
router.get('/admin/conversations/:targetUserId', protect, getConversationsForAdmin);
router.get('/admin/messages/:targetUserId/:otherUserId', protect, getMessagesForAdmin);
router.get('/admin/users/:targetUserId', protect, getUsersForAdmin);


module.exports = router;
