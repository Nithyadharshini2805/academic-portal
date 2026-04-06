const express = require('express');
const router  = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { verifyToken } = require('../middleware/auth');

router.use(verifyToken);
router.get('/kpi',           analyticsController.kpi);
router.get('/performance',   analyticsController.performance);
router.get('/leaderboard',   analyticsController.leaderboard);

module.exports = router;
