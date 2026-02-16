const db = require('../config/db');
const bcrypt = require('bcrypt');

/**
 * Obtener todos los usuarios (para Admin y Auditor)
 */
exports.getAllUsers = async (req, res) => {
    try {
        const [users] = await db.query(
            'SELECT id, username, nombres, apellidos, dni, email, role, is_verified, created_at FROM users ORDER BY created_at DESC'
        );

        res.json({
            success: true,
            users
        });
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({
            success: false,
            error: 'Error al obtener la lista de usuarios'
        });
    }
};

/**
 * Crear usuario directamente (Admin only)
 */
exports.createUser = async (req, res) => {
    try {
        const { username, nombres, apellidos, dni, email, password, role } = req.body;

        if (!username || !nombres || !apellidos || !dni || !email || !password || !role) {
            return res.status(400).json({
                success: false,
                error: 'Todos los campos son obligatorios'
            });
        }

        const passwordHash = await bcrypt.hash(password, 10);

        const [result] = await db.query(
            `INSERT INTO users (username, nombres, apellidos, dni, email, password_hash, role, is_verified) 
             VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)`,
            [username, nombres, apellidos, dni, email, passwordHash, role]
        );

        res.status(201).json({
            success: true,
            message: 'Usuario creado exitosamente',
            userId: result.insertId
        });
    } catch (error) {
        console.error('Error al crear usuario:', error);
        res.status(500).json({
            success: false,
            error: 'Error al crear el usuario'
        });
    }
};

/**
 * Actualizar usuario (Admin only)
 */
exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, is_verified } = req.body;

        await db.query(
            'UPDATE users SET role = ?, is_verified = ? WHERE id = ?',
            [role, is_verified, id]
        );

        res.json({
            success: true,
            message: 'Usuario actualizado exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        res.status(500).json({
            success: false,
            error: 'Error al actualizar el usuario'
        });
    }
};

/**
 * Eliminar usuario (Admin only)
 */
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        await db.query('DELETE FROM users WHERE id = ?', [id]);

        res.json({
            success: true,
            message: 'Usuario eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        res.status(500).json({
            success: false,
            error: 'Error al eliminar el usuario'
        });
    }
};

/**
 * Asignar un curso a uno o más usuarios (Admin only)
 */
exports.assignCourse = async (req, res) => {
    try {
        const { courseId, userIds } = req.body;

        if (!courseId || !userIds || !Array.isArray(userIds)) {
            return res.status(400).json({
                success: false,
                error: 'Cursos e IDs de usuario son requeridos'
            });
        }

        // Insertar asignaciones ignorando duplicados
        const values = userIds.map(userId => [userId, courseId]);
        await db.query(
            'INSERT IGNORE INTO user_assignments (user_id, course_id) VALUES ?',
            [values]
        );

        res.json({
            success: true,
            message: 'Cursos asignados correctamente'
        });
    } catch (error) {
        console.error('Error al asignar curso:', error);
        res.status(500).json({
            success: false,
            error: 'Error al procesar las asignaciones'
        });
    }
};

/**
 * Obtener usuarios asignados a un curso (Admin/Auditor)
 */
exports.getCourseAssignments = async (req, res) => {
    try {
        const { courseId } = req.params;
        const [assignments] = await db.query(
            `SELECT u.id, u.username, u.nombres, u.apellidos, ua.assigned_at 
             FROM user_assignments ua 
             JOIN users u ON ua.user_id = u.id 
             WHERE ua.course_id = ?`,
            [courseId]
        );

        res.json({
            success: true,
            assignments
        });
    } catch (error) {
        console.error('Error al obtener asignaciones:', error);
        res.status(500).json({
            success: false,
            error: 'Error al obtener la lista de asignados'
        });
    }
};

/**
 * Eliminar una asignación (Admin only)
 */
exports.removeAssignment = async (req, res) => {
    try {
        const { userId, courseId } = req.query;

        await db.query(
            'DELETE FROM user_assignments WHERE user_id = ? AND course_id = ?',
            [userId, courseId]
        );

        res.json({
            success: true,
            message: 'Asignación removida correctamente'
        });
    } catch (error) {
        console.error('Error al eliminar asignación:', error);
        res.status(500).json({
            success: false,
            error: 'Error al eliminar la asignación'
        });
    }
};
/**
 * Obtener todos los cursos con sus módulos (Catálogo completo para Admin)
 */
exports.getAllCourses = async (req, res) => {
    try {
        const [courses] = await db.query('SELECT * FROM courses');

        // Para cada curso, obtener sus módulos
        const coursesWithModules = await Promise.all(courses.map(async (course) => {
            const [modules] = await db.query('SELECT id, slug, title FROM modules WHERE course_id = ?', [course.id]);
            return {
                ...course,
                id: course.slug,
                dbId: course.id,
                modules: modules.map(m => ({
                    ...m,
                    id: m.slug,
                    dbId: m.id
                }))
            };
        }));

        res.json({
            success: true,
            courses: coursesWithModules
        });
    } catch (error) {
        console.error('Error al obtener catálogo completo:', error);
        res.status(500).json({
            success: false,
            error: 'Error al obtener el catálogo de cursos'
        });
    }
};
