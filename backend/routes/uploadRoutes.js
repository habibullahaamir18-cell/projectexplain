const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, admin } = require('../middlewares/authMiddleware');
const Document = require('../models/Document');

// @desc    Get documents for a specific user (Admin only)
// @route   GET /api/upload/user/:userId
// @access  Private/Admin
router.get('/user/:userId', protect, admin, async (req, res) => {
    try {
        const documents = await Document.find({ user: req.params.userId }).sort({ createdAt: -1 });
        res.json(documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Config
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

// @desc    Upload a file
// @route   POST /api/upload
// @access  Private
router.post('/', protect, upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400);
            throw new Error('No file uploaded');
        }

        const document = await Document.create({
            user: req.user._id,
            filename: req.file.filename,
            originalName: req.file.originalname,
            path: req.file.path,
            mimetype: req.file.mimetype,
            size: req.file.size,
        });

        res.status(201).json(document);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// @desc    Get all user files
// @route   GET /api/upload
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const documents = await Document.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(documents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete a file
// @route   DELETE /api/upload/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);

        if (!document) {
            res.status(404);
            throw new Error('Document not found');
        }

        if (document.user.toString() !== req.user._id.toString()) {
            res.status(401);
            throw new Error('Not authorized');
        }

        // Delete from file system
        if (fs.existsSync(document.path)) {
            fs.unlinkSync(document.path);
        }

        await document.deleteOne();
        res.json({ message: 'File removed' });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
