import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen } from 'lucide-react';

export default function CourseViewer({ course, module, onBack, onStartQuiz }) {
    const [currentLesson, setCurrentLesson] = useState(0);
    const lessons = module.lessons;

    const handleNext = () => {
        if (currentLesson < lessons.length - 1) {
            setCurrentLesson(currentLesson + 1);
        }
    };

    const handlePrevious = () => {
        if (currentLesson > 0) {
            setCurrentLesson(currentLesson - 1);
        }
    };

    const isLastLesson = currentLesson === lessons.length - 1;

    return (
        <div className="container">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <button
                    className="btn btn-secondary mb-3"
                    onClick={onBack}
                >
                    <ArrowLeft size={20} /> Volver
                </button>

                <div className="glass-card">
                    <div className="flex-between mb-3">
                        <div>
                            <h1 className="mb-1">{module.title}</h1>
                            <p style={{ color: 'var(--text-secondary)' }}>
                                {course.title}
                            </p>
                        </div>
                        <div
                            style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: 'var(--radius-md)',
                                background: `linear-gradient(135deg, ${course.color}, ${course.color}dd)`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <BookOpen size={32} color="white" />
                        </div>
                    </div>

                    <div className="mb-3">
                        <div className="flex-between mb-2">
                            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                Lección {currentLesson + 1} de {lessons.length}
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${((currentLesson + 1) / lessons.length) * 100}%` }}
                            />
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentLesson}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            <h2 className="mb-3">{lessons[currentLesson].title}</h2>
                            <div
                                style={{
                                    color: 'var(--text-secondary)',
                                    lineHeight: '1.8',
                                    whiteSpace: 'pre-line'
                                }}
                            >
                                {lessons[currentLesson].content}
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    <div className="flex-between mt-4">
                        <button
                            className="btn btn-secondary"
                            onClick={handlePrevious}
                            disabled={currentLesson === 0}
                            style={{
                                opacity: currentLesson === 0 ? 0.5 : 1,
                                cursor: currentLesson === 0 ? 'not-allowed' : 'pointer'
                            }}
                        >
                            <ArrowLeft size={20} /> Anterior
                        </button>

                        {isLastLesson ? (
                            <button
                                className="btn btn-success"
                                onClick={onStartQuiz}
                            >
                                Comenzar Cuestionario 🎯
                            </button>
                        ) : (
                            <button
                                className="btn btn-primary"
                                onClick={handleNext}
                            >
                                Siguiente <ArrowRight size={20} />
                            </button>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
