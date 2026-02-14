const db = require('../config/db');

/**
 * Obtener el perfil del usuario autenticado
 */
exports.getProfile = async (req, res) => {
    try {
        // El ID del usuario viene del middleware de autenticación (req.user.userId)
        const userId = req.user.userId;

        const [users] = await db.query(
            'SELECT id, username, nombres, apellidos, dni, email, is_verified, created_at FROM users WHERE id = ?',
            [userId]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Usuario no encontrado'
            });
        }

        res.json({
            success: true,
            user: users[0]
        });

    } catch (error) {
        console.error('Error al obtener perfil:', error);
        res.status(500).json({
            success: false,
            error: 'Error al obtener información del perfil'
        });
    }
};
