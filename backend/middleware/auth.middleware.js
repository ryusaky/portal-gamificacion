const jwt = require('jsonwebtoken');

/**
 * Middleware para verificar el token JWT en las peticiones
 */
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer <token>

    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Acceso denegado. No se proporcionó un token.'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(403).json({
            success: false,
            error: 'Token inválido o expirado'
        });
    }
};

module.exports = {
    verifyToken
};
