const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');

// ... (existing code for getMessages, getMessageById etc) ...

// @desc    Get conversations for a specific user (Admin View)
// @route   GET /api/chat/admin/conversations/:targetUserId
// @access  Private/Admin
const getConversationsForAdmin = async (req, res) => {
    try {
        // Ensure requestor is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const targetUserId = req.params.targetUserId.trim();

        if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
            return res.status(400).json({ message: 'Invalid User ID' });
        }

        const targetId = new mongoose.Types.ObjectId(targetUserId);

        const conversations = await Message.aggregate([
            {
                $match: {
                    $or: [{ sender: targetId }, { receiver: targetId }]
                }
            },
            {
                $sort: { createdAt: -1 }
            },
            {
                $project: {
                    sender: 1,
                    receiver: 1,
                    content: 1,
                    createdAt: 1,
                    partnerId: {
                        $cond: {
                            if: { $eq: ["$sender", targetId] },
                            then: "$receiver",
                            else: "$sender"
                        }
                    }
                }
            },
            {
                $match: {
                    partnerId: { $ne: targetId } // Exclude self-chats effectively
                }
            },
            {
                $group: {
                    _id: "$partnerId",
                    lastMessage: { $first: "$content" },
                    lastMessageTime: { $first: "$createdAt" }
                }
            },
            {
                $lookup: {
                    from: "users", // collection name for User model
                    localField: "_id",
                    foreignField: "_id",
                    as: "partnerDetails"
                }
            },
            {
                $unwind: "$partnerDetails"
            },
            {
                $project: {
                    _id: "$partnerDetails._id",
                    name: "$partnerDetails.name",
                    username: "$partnerDetails.username",
                    headerImage: "$partnerDetails.headerImage",
                    lastMessage: 1,
                    lastMessageTime: 1,
                    participantId: "$partnerDetails._id"
                }
            },
            {
                $sort: { lastMessageTime: -1 }
            }
        ]);

        res.json(conversations);
    } catch (error) {
        console.error("Error fetching conversations for admin:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get messages between two users
// @route   GET /api/chat/:userId
// @access  Private
const getMessages = async (req, res) => {
    try {
        const { userId } = req.params;
        const myId = req.user._id;

        const messages = await Message.find({
            $or: [
                { sender: myId, receiver: userId },
                { sender: userId, receiver: myId },
            ],
        }).sort({ createdAt: 1 });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a specific message
// @route   GET /api/chat/message/:id
// @access  Private
const getMessageById = async (req, res) => {
    try {
        const message = await Message.findById(req.params.id);
        if (message) {
            res.json(message);
        } else {
            res.status(404).json({ message: 'Message not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users for chat (excluding admins)
// @route   GET /api/chat/users
// @access  Private
const getUsers = async (req, res) => {
    try {
        const users = await User.find({
            _id: { $ne: req.user._id },
            role: { $ne: 'admin' } // Exclude admins
        }).select('name username headerImage');
        res.json(users);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get unread message counts
// @route   GET /api/chat/unread
// @access  Private
const getUnreadCounts = async (req, res) => {
    try {
        const unread = await Message.aggregate([
            {
                $match: {
                    receiver: req.user._id,
                    readBy: { $ne: req.user._id }
                }
            },
            {
                $group: {
                    _id: "$sender",
                    count: { $sum: 1 }
                }
            }
        ]);

        // Convert to map/object for easier frontend usage
        const unreadMap = {};
        unread.forEach(item => {
            unreadMap[item._id] = item.count;
        });

        res.json(unreadMap);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark messages from a user as read
// @route   PUT /api/chat/read/:senderId
// @access  Private
const markMessagesRead = async (req, res) => {
    try {
        const { senderId } = req.params;
        await Message.updateMany(
            {
                sender: senderId,
                receiver: req.user._id,
                readBy: { $ne: req.user._id }
            },
            {
                $addToSet: { readBy: req.user._id }
            }
        );
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get users I have chatted with (Conversations)
// @route   GET /api/chat/conversations
// @access  Private
const getConversations = async (req, res) => {
    try {
        const myId = req.user._id.toString(); // Ensure string
        // Find all messages involving me, sorted by newest
        const messages = await Message.find({
            $or: [{ sender: req.user._id }, { receiver: req.user._id }]
        })
            .sort({ createdAt: -1 })
            .sort({ createdAt: -1 })
            .populate('sender', 'name username headerImage role')
            .populate('receiver', 'name username headerImage role');


        const usersMap = new Map();

        messages.forEach(msg => {
            if (!msg.sender || !msg.receiver) return; // Safety check

            const senderId = msg.sender._id.toString();
            const receiverId = msg.receiver._id.toString();

            const isSender = senderId === myId;
            const otherUser = isSender ? msg.receiver : msg.sender;
            const otherId = otherUser._id.toString();

            // Self-chat prevention (shouldn't happen but just in case)
            if (otherId === myId) return;

            // Filter out admins from conversation list
            if (otherUser.role === 'admin') return;


            if (!usersMap.has(otherId)) {
                usersMap.set(otherId, {
                    _id: otherUser._id,
                    name: otherUser.name,
                    username: otherUser.username,
                    headerImage: otherUser.headerImage,
                    lastMessage: msg.content,
                    lastMessageTime: msg.createdAt,
                    participantId: otherId
                });
            }
        });

        const conversations = Array.from(usersMap.values());
        res.json(conversations);
    } catch (error) {
        console.error("Error fetching conversations:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all users for chat (Admin View) - potential contacts for target user
// @route   GET /api/chat/admin/users/:targetUserId
// @access  Private/Admin
const getUsersForAdmin = async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }
        const { targetUserId } = req.params;

        const users = await User.find({
            _id: { $ne: targetUserId },
            role: { $ne: 'admin' }
        }).select('name username headerImage');
        res.json(users);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete entire conversation with a user
// @route   DELETE /api/chat/conversation/:otherUserId
// @access  Private
const deleteConversation = async (req, res) => {
    try {
        const myId = req.user._id;
        const { otherUserId } = req.params;

        await Message.deleteMany({
            $or: [
                { sender: myId, receiver: otherUserId },
                { sender: otherUserId, receiver: myId }
            ]
        });

        res.json({ message: 'Conversation deleted successfully' });
    } catch (error) {
        console.error("Error deleting conversation:", error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get messages between two users (Admin View)
// @route   GET /api/chat/admin/messages/:targetUserId/:otherUserId
// @access  Private/Admin
const getMessagesForAdmin = async (req, res) => {
    try {
        // Ensure requestor is admin
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const { targetUserId, otherUserId } = req.params;

        const messages = await Message.find({
            $or: [
                { sender: targetUserId, receiver: otherUserId },
                { sender: otherUserId, receiver: targetUserId },
            ],
        }).sort({ createdAt: 1 });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};




module.exports = {
    getMessages,
    getMessageById,
    getUsers,
    getUnreadCounts,
    markMessagesRead,
    getConversations,
    deleteConversation,
    getMessagesForAdmin,
    getConversationsForAdmin,
    getUsersForAdmin
};

