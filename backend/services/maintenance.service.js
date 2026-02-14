const db = require('../config/db');

/**
 * Servicio de mantenimiento para tareas automáticas en la base de datos
 */

const cleanupUnverifiedUsers = async () => {
    try {
        console.log(`${new Date().toISOString()} - [Mantenimiento] Iniciando limpieza de usuarios no verificados...`);

        // Borrar usuarios no verificados con más de 48 horas de antigüedad
        const [result] = await db.query(
            'DELETE FROM users WHERE is_verified = FALSE AND created_at < DATE_SUB(NOW(), INTERVAL 48 HOUR)'
        );

        if (result.affectedRows > 0) {
            console.log(`✅ [Mantenimiento] Se eliminaron ${result.affectedRows} cuentas no verificadas antiguas.`);
        } else {
            console.log('ℹ️ [Mantenimiento] No se encontraron cuentas para limpiar.');
        }

    } catch (error) {
        console.error('❌ [Mantenimiento] Error al limpiar usuarios:', error);
    }
};

/**
 * Inicia las tareas de mantenimiento programadas
 */
const startMaintenanceTasks = () => {
    // Ejecutar limpieza al iniciar el servidor
    cleanupUnverifiedUsers();

    // Ejecutar limpieza cada 6 horas (en milisegundos)
    const SIX_HOURS = 6 * 60 * 60 * 1000;
    setInterval(cleanupUnverifiedUsers, SIX_HOURS);
};

module.exports = {
    startMaintenanceTasks,
    cleanupUnverifiedUsers
};
