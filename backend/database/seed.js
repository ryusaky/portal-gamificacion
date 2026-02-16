const db = require('../config/db');
const coursesData = require('../../src/data/courses.json');

async function getOrInsertCourse(course) {
    const [res] = await db.query(
        'INSERT INTO courses (slug, title, description, icon, color) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title)',
        [course.id, course.title, course.description, course.icon, course.color]
    );

    if (res.insertId) return res.insertId;

    const [rows] = await db.query('SELECT id FROM courses WHERE slug = ?', [course.id]);
    return rows[0].id;
}

async function getOrInsertModule(courseId, module) {
    const [res] = await db.query(
        'INSERT INTO modules (course_id, slug, title) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title)',
        [courseId, module.id, module.title]
    );

    if (res.insertId) return res.insertId;

    const [rows] = await db.query('SELECT id FROM modules WHERE course_id = ? AND slug = ?', [courseId, module.id]);
    return rows[0].id;
}

const seed = async () => {
    try {
        console.log('🌱 Iniciando población de datos robusta...');

        for (const course of coursesData.courses) {
            console.log(`📦 Curso: ${course.title}`);
            const dbCourseId = await getOrInsertCourse(course);

            for (const module of course.modules) {
                console.log(`  🔹 Módulo: ${module.title}`);
                const dbModuleId = await getOrInsertModule(dbCourseId, module);

                // Limpiar lecciones y quiz previos para evitar duplicados si re-ejecutamos
                await db.query('DELETE FROM lessons WHERE module_id = ?', [dbModuleId]);
                await db.query('DELETE FROM quizzes WHERE module_id = ?', [dbModuleId]);

                // Insertar lecciones
                for (let i = 0; i < module.lessons.length; i++) {
                    const lesson = module.lessons[i];
                    await db.query(
                        'INSERT INTO lessons (module_id, title, content, video_url, video_duration, order_index) VALUES (?, ?, ?, ?, ?, ?)',
                        [dbModuleId, lesson.title, lesson.content, lesson.video_url || null, lesson.video_duration || null, i]
                    );
                }

                // Insertar Quiz
                await db.query('INSERT INTO quizzes (module_id) VALUES (?)', [dbModuleId]);
                const [quizRows] = await db.query('SELECT id FROM quizzes WHERE module_id = ?', [dbModuleId]);
                const dbQuizId = quizRows[0].id;

                // Insertar preguntas
                for (const q of module.quiz.questions) {
                    const [qRes] = await db.query(
                        'INSERT INTO questions (quiz_id, question, correct_answer, points) VALUES (?, ?, ?, ?)',
                        [dbQuizId, q.question, q.correctAnswer, q.points]
                    );
                    const dbQuestionId = qRes.insertId;

                    for (let j = 0; j < q.options.length; j++) {
                        await db.query(
                            'INSERT INTO question_options (question_id, option_text, option_index) VALUES (?, ?, ?)',
                            [dbQuestionId, q.options[j], j]
                        );
                    }
                }
            }
        }

        console.log('✅ Seeding completado con éxito.');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error fatal en seeding:', error.message);
        console.error(error.stack);
        process.exit(1);
    }
};

seed();
