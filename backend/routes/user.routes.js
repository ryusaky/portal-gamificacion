const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { verifyToken } = require('../middleware/auth.middleware');

// Todas las rutas aquí requieren autenticación
router.get('/profile', verifyToken, userController.getProfile);
router.get('/stats', verifyToken, userController.getStats);
router.get('/leaderboard', verifyToken, userController.getLeaderboard);
router.get('/progress', verifyToken, userController.getProgress);
router.post('/progress', verifyToken, userController.saveProgress);
router.post('/scores', verifyToken, userController.saveScore);
router.get('/achievements', verifyToken, userController.getAchievements);

module.exports = router;
