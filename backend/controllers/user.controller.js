const db = require('../config/db');
const achievementService = require('../services/achievement.service');

// Obtener perfil (ya existe, lo mantenemos)
exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;
        const [users] = await db.query(
            'SELECT id, username, nombres, apellidos, dni, email, is_verified, created_at FROM users WHERE id = ?',
            [userId]
        );
        if (users.length === 0) return res.status(404).json({ success: false, error: 'Usuario no encontrado' });
        res.json({ success: true, user: users[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Error al obtener perfil' });
    }
};

// Registrar progreso de módulo
exports.saveProgress = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { courseId, moduleId } = req.body;

        await db.query(
            'INSERT INTO user_progress (user_id, course_id, module_id, completed) VALUES (?, ?, ?, TRUE) ON DUPLICATE KEY UPDATE completed=TRUE, completed_at=NOW()',
            [userId, courseId, moduleId]
        );

        // Al completar un módulo, también checkeamos logros (pueden depender solo de esto)
        const newAchievements = await achievementService.checkAndUnlockAchievements(userId, courseId, moduleId);

        res.json({
            success: true,
            message: 'Progreso guardado',
            newAchievements
        });
    } catch (error) {
        console.error('Error al guardar progreso:', error);
        res.status(500).json({ success: false, error: 'Error al persistir el progreso' });
    }
};

// Guardar puntuación de quiz
exports.saveScore = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { courseId, moduleId, score, maxScore, percentage, durationSeconds } = req.body;

        await db.query(
            'INSERT INTO scores (user_id, course_id, module_id, score, max_score, percentage) VALUES (?, ?, ?, ?, ?, ?)',
            [userId, courseId, moduleId, score, maxScore, percentage]
        );

        // Evaluar logros (aquí pasan datos de score y tiempo)
        const newAchievements = await achievementService.checkAndUnlockAchievements(userId, courseId, moduleId, {
            percentage,
            durationSeconds
        });

        res.json({
            success: true,
            message: 'Puntuación guardada',
            newAchievements
        });
    } catch (error) {
        console.error('Error al guardar puntuación:', error);
        res.status(500).json({ success: false, error: 'Error al persistir la puntuación' });
    }
};

// Obtener logros del usuario
exports.getAchievements = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [userAchievements] = await db.query(
            `SELECT ad.*, a.unlocked_at 
             FROM achievement_definitions ad
             JOIN achievements a ON ad.id = a.achievement_id
             WHERE a.user_id = ?`,
            [userId]
        );

        res.json({
            success: true,
            achievements: userAchievements
        });
    } catch (error) {
        console.error('Error al obtener logros:', error);
        res.status(500).json({ success: false, error: 'Error al obtener logros' });
    }
};

// Obtener progreso general del usuario
exports.getProgress = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [progress] = await db.query(
            'SELECT course_id, module_id, completed_at FROM user_progress WHERE user_id = ?',
            [userId]
        );

        // Transformar a formato que el frontend espera (objeto anidado)
        const formattedProgress = {};
        progress.forEach(p => {
            if (!formattedProgress[p.course_id]) formattedProgress[p.course_id] = {};
            formattedProgress[p.course_id][p.module_id] = true;
        });

        res.json({
            success: true,
            progress: formattedProgress
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Error al obtener progreso' });
    }
};

// Obtener estadísticas agregadas del usuario
exports.getStats = async (req, res) => {
    try {
        const userId = req.user.userId;

        // 1. Módulos completados
        const [progress] = await db.query(
            'SELECT COUNT(*) as completedModules FROM user_progress WHERE user_id = ? AND completed = TRUE',
            [userId]
        );

        // 2. Promedio de notas
        const [scores] = await db.query(
            'SELECT AVG(percentage) as averagePercentage FROM scores WHERE user_id = ?',
            [userId]
        );

        // 3. Logros desbloqueados
        const [achievements] = await db.query(
            'SELECT COUNT(*) as achievementsUnlocked FROM achievements WHERE user_id = ?',
            [userId]
        );

        // 4. Ranking
        const [ranking] = await db.query(
            `SELECT user_id, SUM(score) as totalScore 
             FROM scores GROUP BY user_id ORDER BY totalScore DESC`
        );

        const rankIndex = ranking.findIndex(r => r.user_id === userId);
        const rank = rankIndex !== -1 ? rankIndex + 1 : null;

        res.json({
            success: true,
            stats: {
                completedModules: progress[0].completedModules || 0,
                averagePercentage: Math.round(scores[0].averagePercentage || 0),
                achievementsUnlocked: achievements[0].achievementsUnlocked || 0,
                rank
            }
        });
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({ success: false, error: 'Error al obtener estadísticas' });
    }
};

// Obtener el ranking global
exports.getLeaderboard = async (req, res) => {
    try {
        const [leaderboard] = await db.query(
            `SELECT 
                u.username as userName,
                IFNULL(SUM(s.score), 0) as totalScore,
                IFNULL(AVG(s.percentage), 0) as percentage,
                (SELECT COUNT(*) FROM user_progress up WHERE up.user_id = u.id AND up.completed = TRUE) as completedModules
            FROM users u
            LEFT JOIN scores s ON u.id = s.user_id
            GROUP BY u.id
            HAVING totalScore > 0 OR completedModules > 0
            ORDER BY totalScore DESC, completedModules DESC
            LIMIT 10`
        );

        res.json({
            success: true,
            leaderboard: leaderboard.map(row => ({
                ...row,
                totalScore: parseInt(row.totalScore),
                percentage: Math.round(row.percentage),
                completedModules: parseInt(row.completedModules)
            }))
        });
    } catch (error) {
        console.error('Error al obtener leaderboard:', error);
        res.status(500).json({ success: false, error: 'Error al obtener leaderboard' });
    }
};
