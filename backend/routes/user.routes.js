const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { verifyToken } = require('../middleware/auth.middleware');

// Todas las rutas aquí requieren autenticación
router.get('/profile', verifyToken, userController.getProfile);

module.exports = router;
