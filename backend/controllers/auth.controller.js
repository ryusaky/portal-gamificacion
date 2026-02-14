const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/db');
const { sendVerificationEmail } = require('../services/email.service');

// Registrar nuevo usuario
exports.register = async (req, res) => {
    try {
        const { username, nombres, apellidos, dni, email, password } = req.body;

        // Validaciones
        if (!username || !nombres || !apellidos || !dni || !email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Todos los campos son obligatorios'
            });
        }

        // Validar DNI (8 dígitos numéricos)
        if (!/^\d{8}$/.test(dni)) {
            return res.status(400).json({
                success: false,
                error: 'El DNI debe tener exactamente 8 dígitos numéricos'
            });
        }

        // Validar email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                error: 'Email inválido'
            });
        }

        // Validar contraseña
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                error: 'La contraseña debe tener al menos 6 caracteres'
            });
        }

        // Verificar si el usuario ya existe
        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE username = ? OR email = ? OR dni = ?',
            [username, email, dni]
        );

        if (existingUsers.length > 0) {
            return res.status(400).json({
                success: false,
                error: 'El usuario, email o DNI ya está registrado'
            });
        }

        // Hash de contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Generar token de verificación
        const verificationToken = crypto.randomBytes(32).toString('hex');

        // Insertar usuario
        const [result] = await db.query(
            `INSERT INTO users (username, nombres, apellidos, dni, email, password_hash, verification_token) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [username, nombres, apellidos, dni, email, passwordHash, verificationToken]
        );

        // Enviar email de verificación
        try {
            await sendVerificationEmail(email, username, verificationToken);
        } catch (emailError) {
            console.error('Error al enviar email:', emailError);
            // No fallar el registro si el email falla
        }

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente. Por favor verifica tu email.',
            userId: result.insertId
        });

    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({
            success: false,
            error: 'Error al registrar usuario'
        });
    }
};

// Login
exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                error: 'Usuario y contraseña son obligatorios'
            });
        }

        // Buscar usuario
        const [users] = await db.query(
            'SELECT * FROM users WHERE username = ?',
            [username]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                error: 'Usuario o contraseña incorrectos'
            });
        }

        const user = users[0];

        // Verificar contraseña
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) {
            return res.status(401).json({
                success: false,
                error: 'Usuario o contraseña incorrectos'
            });
        }

        // Verificar si la cuenta está verificada
        if (!user.is_verified) {
            return res.status(403).json({
                success: false,
                error: 'Por favor verifica tu cuenta de email antes de iniciar sesión',
                needsVerification: true,
                email: user.email
            });
        }

        // Generar JWT
        const token = jwt.sign(
            {
                userId: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                username: user.username,
                nombres: user.nombres,
                apellidos: user.apellidos,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            success: false,
            error: 'Error al iniciar sesión'
        });
    }
};

// Verificar email
exports.verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;

        if (!token) {
            return res.status(400).json({
                success: false,
                error: 'Token de verificación requerido'
            });
        }

        // Buscar usuario con el token
        const [users] = await db.query(
            'SELECT * FROM users WHERE verification_token = ?',
            [token]
        );

        if (users.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Token de verificación inválido o expirado'
            });
        }

        const user = users[0];

        // Verificar expiración (24 horas)
        const createdAt = new Date(user.created_at);
        const now = new Date();
        const hoursSinceCreation = (now - createdAt) / (1000 * 60 * 60);

        if (hoursSinceCreation > 24) {
            return res.status(400).json({
                success: false,
                error: 'El enlace de verificación ha expirado (validez de 24h). Por favor, solicita uno nuevo.',
                expired: true
            });
        }

        // Si ya está verificado
        if (user.is_verified) {
            return res.json({
                success: true,
                message: 'Esta cuenta ya ha sido verificada',
                alreadyVerified: true
            });
        }

        // Actualizar usuario como verificado
        await db.query(
            'UPDATE users SET is_verified = TRUE, verified_at = NOW(), verification_token = NULL WHERE id = ?',
            [user.id]
        );

        res.json({
            success: true,
            message: '¡Cuenta verificada exitosamente! Ya puedes iniciar sesión.',
            username: user.username
        });

    } catch (error) {
        console.error('Error en verificación:', error);
        res.status(500).json({
            success: false,
            error: 'Error al verificar cuenta'
        });
    }
};

// Reenviar email de verificación
exports.resendVerification = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email es requerido'
            });
        }

        // Buscar usuario
        const [users] = await db.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'No se encontró una cuenta con ese email'
            });
        }

        const user = users[0];

        if (user.is_verified) {
            return res.status(400).json({
                success: false,
                error: 'Esta cuenta ya está verificada'
            });
        }

        // Generar nuevo token
        const verificationToken = crypto.randomBytes(32).toString('hex');

        // Actualizamos el token y el created_at para resetear la ventana de 24h
        await db.query(
            'UPDATE users SET verification_token = ?, created_at = NOW() WHERE id = ?',
            [verificationToken, user.id]
        );

        // Enviar email
        await sendVerificationEmail(email, user.username, verificationToken);

        res.json({
            success: true,
            message: 'Email de verificación reenviado exitosamente'
        });

    } catch (error) {
        console.error('Error al reenviar verificación:', error);
        res.status(500).json({
            success: false,
            error: 'Error al reenviar email de verificación'
        });
    }
};
