const HealthLog = require('../models/HealthLog');

// @desc    Add a health log
// @route   POST /api/health
// @access  Private
const addLog = async (req, res) => {
    try {
        const { type, bpSystolic, bpDiastolic, sugarLevel, readingTime, date } = req.body;

        const log = new HealthLog({
            user: req.user._id,
            type,
            bpSystolic,
            bpDiastolic,
            sugarLevel,
            readingTime,
            date: date || Date.now()
        });

        const createdLog = await log.save();
        res.status(201).json(createdLog);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Get user logs
// @route   GET /api/health
// @access  Private
const getLogs = async (req, res) => {
    try {
        const logs = await HealthLog.find({ user: req.user._id }).sort({ date: -1, createdAt: -1 });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get last 3 logs
// @route   GET /api/health/recent
// @access  Private
const getRecentLogs = async (req, res) => {
    try {
        const logs = await HealthLog.find({ user: req.user._id })
            .sort({ date: -1, createdAt: -1 })
            .limit(3);
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get latest discrete logs for live data (latest BP and latest Sugar separately)
// @route   GET /api/health/latest
// @access  Private
const getLatestLog = async (req, res) => {
    try {
        // Find latest log that has BP data
        const latestBp = await HealthLog.findOne({
            user: req.user._id,
            $or: [{ type: 'bp' }, { type: 'both' }]
        }).sort({ createdAt: -1 });

        // Find latest log that has Sugar data
        const latestSugar = await HealthLog.findOne({
            user: req.user._id,
            $or: [{ type: 'sugar' }, { type: 'both' }]
        }).sort({ createdAt: -1 });

        res.json({
            bp: latestBp || {},
            sugar: latestSugar || {}
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    addLog,
    getLogs,
    getRecentLogs,
    getLatestLog,
};
