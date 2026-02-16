const db = require('../config/db');

/**
 * Evalúa si un usuario ha ganado nuevos logros tras una acción (completar módulo, quiz, etc.)
 * @param {number} userId - ID del usuario
 * @param {string} courseId - Slug del curso
 * @param {string} moduleId - Slug del módulo
 * @param {Object} context - Datos adicionales (score, durationSeconds, etc.)
 */
exports.checkAndUnlockAchievements = async (userId, courseId, moduleId, context = {}) => {
    try {
        const unlockedNow = [];

        // Función auxiliar para registrar el logro en la DB si no existe
        const tryUnlock = async (achievementId) => {
            const [existing] = await db.query(
                'SELECT id FROM achievements WHERE user_id = ? AND achievement_id = ?',
                [userId, achievementId]
            );

            if (existing.length === 0) {
                await db.query(
                    'INSERT INTO achievements (user_id, achievement_id, unlocked_at) VALUES (?, ?, NOW())',
                    [userId, achievementId]
                );
                unlockedNow.push(achievementId);
                return true;
            }
            return false;
        };

        // --- LÓGICA DE LOGROS ---

        // 1. Primer Paso (Ya implementado por existir en la tabla user_progress)
        const [progressCount] = await db.query('SELECT COUNT(*) as count FROM user_progress WHERE user_id = ?', [userId]);
        if (progressCount[0].count >= 1) {
            await tryUnlock('first-course');
        }

        // 2. Perfeccionista (100% en un quiz)
        if (context.percentage === 100) {
            await tryUnlock('perfect-score');
        }

        // 3. Demonio de la Velocidad (100% en < 60s)
        if (context.percentage === 100 && context.durationSeconds && context.durationSeconds < 60) {
            await tryUnlock('speed-demon');
        }

        // 4. Estudiante Dedicado (5 módulos completados)
        if (progressCount[0].count >= 5) {
            await tryUnlock('dedicated-student');
        }

        // 5. Búho Nocturno (10 PM - 5 AM)
        const hour = new Date().getHours();
        if (hour >= 22 || hour < 5) {
            await tryUnlock('night-owl');
        }

        // 6. Madrugador (5 AM - 9 AM)
        if (hour >= 5 && hour < 9) {
            await tryUnlock('early-bird');
        }

        // 7. Racha de Bronce (3 días consecutivos)
        const [scoreDates] = await db.query(
            `SELECT DISTINCT DATE(created_at) as date 
             FROM scores WHERE user_id = ? 
             ORDER BY date DESC LIMIT 5`,
            [userId]
        );

        if (scoreDates.length >= 3) {
            let streak = 1;
            for (let i = 0; i < scoreDates.length - 1; i++) {
                const d1 = new Date(scoreDates[i].date);
                const d2 = new Date(scoreDates[i + 1].date);
                const diff = (d1 - d2) / (1000 * 60 * 60 * 24);
                if (diff === 1) streak++;
                else break;
            }
            if (streak >= 3) {
                await tryUnlock('streak-3');
            }
        }

        // 8. Maestros de Categorías (Soft Skills / Security)
        // Nota: Esto requiere queries adicionales para contar módulos por curso
        // Se puede implementar contando módulos únicos en user_progress para esos slugs de curso
        const [categoryProgress] = await db.query(
            `SELECT course_id, COUNT(*) as count FROM user_progress 
             WHERE user_id = ? GROUP BY course_id`,
            [userId]
        );

        for (const cp of categoryProgress) {
            if (cp.course_id === 'soft-skills' && cp.count >= 3) await tryUnlock('all-soft-skills');
            if (cp.course_id === 'info-security' && cp.count >= 3) await tryUnlock('all-security');
        }

        // 9. Completista Total
        const [totalModules] = await db.query('SELECT COUNT(*) as count FROM modules');
        if (progressCount[0].count >= totalModules[0].count && totalModules[0].count > 0) {
            await tryUnlock('all-courses');
        }

        return unlockedNow;
    } catch (error) {
        console.error('Error en checkAndUnlockAchievements:', error);
        return [];
    }
};
