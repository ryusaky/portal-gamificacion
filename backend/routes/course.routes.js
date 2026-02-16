const express = require('express');
const router = express.Router();
const courseController = require('../controllers/course.controller');
const { verifyToken } = require('../middleware/auth.middleware');

// Rutas de cursos (públicas o autenticadas según preferencia, aquí usaremos autenticadas para progreso)
router.get('/', verifyToken, courseController.getAllCourses);
router.get('/:courseSlug/modules/:moduleSlug', verifyToken, courseController.getModuleDetails);

module.exports = router;
