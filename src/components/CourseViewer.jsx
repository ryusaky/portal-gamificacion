import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, Loader } from 'lucide-react';
import { getModuleDetails } from '../utils/api';

export default function CourseViewer({ course, module, onBack, onStartQuiz }) {
    const [currentLesson, setCurrentLesson] = useState(0);
    const [fetchedModule, setFetchedModule] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadModule = async () => {
            try {
                setLoading(true);
                const data = await getModuleDetails(course.id, module.id);
                setFetchedModule(data.module);
            } catch (error) {
                console.error('Error loading module details:', error);
            } finally {
                setLoading(false);
            }
        };
        loadModule();
    }, [course.id, module.id]);

    if (loading) {
        return (
            <div className="container flex-center" style={{ height: '50vh', flexDirection: 'column' }}>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                    <Loader size={48} color="var(--primary)" />
                </motion.div>
                <p className="mt-3">Cargando lecciones...</p>
            </div>
        );
    }

    if (!fetchedModule || !fetchedModule.lessons || fetchedModule.lessons.length === 0) {
        return (
            <div className="container">
                <div className="glass-card text-center">
                    <p>No se encontraron lecciones para este módulo.</p>
                    <button className="btn btn-secondary mt-3" onClick={onBack}>Volver</button>
                </div>
            </div>
        );
    }

    const lessons = fetchedModule.lessons;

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
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <button className="btn btn-secondary mb-3" onClick={onBack}>
                    <ArrowLeft size={20} /> Volver
                </button>

                <div className="glass-card">
                    <div className="flex-between mb-3">
                        <div>
                            <h1 className="mb-1">{fetchedModule.title}</h1>
                            <p style={{ color: 'var(--text-secondary)' }}>{course.title}</p>
                        </div>
                        <div
                            style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: 'var(--radius-md)',
                                background: `linear-gradient(135deg, ${course.color || '#3b82f6'}, ${(course.color || '#3b82f6')}dd)`,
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

                            {/* Debug info - Remove after verification */}
                            {true && lessons[currentLesson].video_url && (
                                <div style={{ fontSize: '0.8rem', color: '#10b981', background: 'rgba(16, 185, 129, 0.1)', padding: '0.5rem', borderRadius: '4px', marginBottom: '1rem', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                    ✅ Video detectado en BD: {lessons[currentLesson].video_url}
                                </div>
                            )}

                            {lessons[currentLesson].video_url && (
                                <div className="video-container mb-4" style={{
                                    position: 'relative',
                                    paddingBottom: '56.25%', // 16:9 aspect ratio
                                    height: 0,
                                    overflow: 'hidden',
                                    borderRadius: 'var(--radius-md)',
                                    background: 'black',
                                    boxShadow: 'var(--shadow-lg)'
                                }}>
                                    <iframe
                                        style={{
                                            position: 'absolute',
                                            top: 0,
                                            left: 0,
                                            width: '100%',
                                            height: '100%',
                                            border: 'none'
                                        }}
                                        src={lessons[currentLesson].video_url}
                                        title={lessons[currentLesson].title}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            )}

                            <div
                                style={{
                                    color: 'var(--text-secondary)',
                                    lineHeight: '1.8',
                                    whiteSpace: 'pre-line',
                                    fontSize: '1.05rem'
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
                                onClick={() => onStartQuiz(fetchedModule)} // Pasar el módulo con el quiz cargado
                            >
                                Comenzar Cuestionario 🎯
                            </button>
                        ) : (
                            <button className="btn btn-primary" onClick={handleNext}>
                                Siguiente <ArrowRight size={20} />
                            </button>
                        )}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
