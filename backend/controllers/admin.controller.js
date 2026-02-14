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
