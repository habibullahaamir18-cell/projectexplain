const express = require('express');
const router = express.Router();
const { addLog, getLogs, getRecentLogs, getLatestLog } = require('../controllers/healthController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/')
    .post(protect, addLog)
    .get(protect, getLogs);

router.route('/recent')
    .get(protect, getRecentLogs);

router.route('/latest')
    .get(protect, getLatestLog);

module.exports = router;
