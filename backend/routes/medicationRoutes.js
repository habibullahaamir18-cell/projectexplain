const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const Medication = require('../models/Medication');

// @desc    Get all medications for user
// @route   GET /api/medications
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const meds = await Medication.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(meds);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Add new medication
// @route   POST /api/medications
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { name, dosage, frequency, times } = req.body;
        const med = await Medication.create({
            user: req.user._id,
            name,
            dosage,
            frequency,
            times
        });
        res.status(201).json(med);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Delete medication
// @route   DELETE /api/medications/:id
// @access  Private
router.delete('/:id', protect, async (req, res) => {
    try {
        const med = await Medication.findById(req.params.id);
        if (!med) {
            return res.status(404).json({ message: 'Medication not found' });
        }
        // Ensure user owns this med
        if (med.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await med.deleteOne();
        res.json({ message: 'Medication removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
