const db = require('../config/db');

// Obtener todos los cursos con sus módulos (Filtrado por asignación para usuarios)
exports.getAllCourses = async (req, res) => {
    try {
        const { userId, role } = req.user;
        // Forzar filtrado estricto por asignaciones para TODOS los usuarios (incluyendo Admin)
        const query = `
            SELECT c.* 
            FROM courses c
            JOIN user_assignments ua ON c.id = ua.course_id
            WHERE ua.user_id = ?
        `;
        const params = [userId];

        console.log('🔍 Ejecutando consulta de cursos con:', { userId, role });
        console.log('📝 SQL:', query.trim());
        console.log('📦 Params:', params);

        const [courses] = await db.query(query, params);
        console.log('📊 Resultados:', courses.length);

        // Para cada curso, obtener sus módulos
        const coursesWithModules = await Promise.all(courses.map(async (course) => {
            const [modules] = await db.query('SELECT id, slug, title FROM modules WHERE course_id = ?', [course.id]);
            return {
                ...course,
                id: course.slug, // Mantener compatibilidad con el frontend usando el slug como id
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
        console.error('Error al obtener cursos:', error);
        res.status(500).json({
            success: false,
            error: 'Error al obtener el catálogo de cursos'
        });
    }
};

// Obtener detalle de un módulo (lecciones + quiz)
exports.getModuleDetails = async (req, res) => {
    try {
        const { courseSlug, moduleSlug } = req.params;

        // Buscar el módulo
        const [moduleRows] = await db.query(
            `SELECT m.* FROM modules m 
             JOIN courses c ON m.course_id = c.id 
             WHERE c.slug = ? AND m.slug = ?`,
            [courseSlug, moduleSlug]
        );

        if (moduleRows.length === 0) {
            return res.status(404).json({
                success: false,
                error: 'Módulo no encontrado'
            });
        }

        const module = moduleRows[0];

        // Obtener lecciones
        const [lessons] = await db.query(
            'SELECT title, content, video_url, video_duration FROM lessons WHERE module_id = ? ORDER BY order_index ASC',
            [module.id]
        );

        // Obtener Quiz
        const [quizzes] = await db.query('SELECT id FROM quizzes WHERE module_id = ?', [module.id]);
        let quiz = null;

        if (quizzes.length > 0) {
            const quizId = quizzes[0].id;
            const [questions] = await db.query('SELECT id, question, correct_answer as correctAnswer, points FROM questions WHERE quiz_id = ?', [quizId]);

            const questionsWithOptions = await Promise.all(questions.map(async (q) => {
                const [options] = await db.query('SELECT option_text FROM question_options WHERE question_id = ? ORDER BY option_index ASC', [q.id]);
                return {
                    ...q,
                    options: options.map(o => o.option_text)
                };
            }));

            quiz = {
                questions: questionsWithOptions
            };
        }

        res.json({
            success: true,
            module: {
                id: module.slug,
                title: module.title,
                lessons,
                quiz
            }
        });

    } catch (error) {
        console.error('Error al obtener detalles del módulo:', error);
        res.status(500).json({
            success: false,
            error: 'Error al obtener detalles del módulo'
        });
    }
};
