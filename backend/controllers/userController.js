const User = require('../models/User');
const HealthLog = require('../models/HealthLog');
const { Parser } = require('json2csv');

// @desc    Export user data (Profile + Health Logs) to CSV
// @route   GET /api/users/export
// @access  Private
const exportUserData = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId).select('-password');
        const logs = await HealthLog.find({ user: userId }).sort({ createdAt: -1 });

        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        const fields = ['Section', 'Date', 'Time', 'SystolicBP', 'DiastolicBP', 'SugarLevel', 'Pulse', 'Notes'];
        const data = [];

        // 1. Profile Data
        data.push({
            Section: 'Profile',
            Date: new Date().toLocaleDateString(),
            Time: '',
            SystolicBP: '',
            DiastolicBP: '',
            SugarLevel: '',
            Pulse: '',
            Notes: `Name: ${user.name}, Email: ${user.email}, Role: ${user.role}`
        });

        // 2. Health Logs
        logs.forEach(log => {
            data.push({
                Section: 'Health Log',
                Date: new Date(log.date).toLocaleDateString(),
                Time: log.time,
                SystolicBP: log.systolicBP,
                DiastolicBP: log.diastolicBP,
                SugarLevel: log.sugarLevel,
                Pulse: log.pulse,
                Notes: log.mood ? `Mood: ${log.mood}` : ''
            });
        });

        const json2csvParser = new Parser({ fields });
        const csv = json2csvParser.parse(data);

        res.header('Content-Type', 'text/csv');
        res.attachment(`meditrack_data_${user.username}_${Date.now()}.csv`);
        return res.send(csv);

    } catch (error) {
        res.status(500).json({ message: 'Export failed: ' + error.message });
    }
};

module.exports = {
    exportUserData
};
