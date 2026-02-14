/**
 * Middleware para verificar roles de usuario
 * @param {Array} allowedRoles - Lista de roles permitidos para la ruta
 */
const authorize = (allowedRoles = []) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: 'No autorizado'
            });
        }

        const { role } = req.user;

        if (allowedRoles.length && !allowedRoles.includes(role)) {
            return res.status(403).json({
                success: false,
                error: 'No tienes permisos suficientes para realizar esta acción'
            });
        }

        next();
    };
};

module.exports = {
    authorize
};
