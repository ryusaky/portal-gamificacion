const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/role.middleware');

// Rutas protegidas para Admin y Auditor (solo lectura)
router.get('/users', verifyToken, authorize(['admin', 'auditor']), adminController.getAllUsers);

// Rutas exclusivas para Admin (escritura)
router.post('/users', verifyToken, authorize(['admin']), adminController.createUser);
router.put('/users/:id', verifyToken, authorize(['admin']), adminController.updateUser);
router.delete('/users/:id', verifyToken, authorize(['admin']), adminController.deleteUser);

module.exports = router;
