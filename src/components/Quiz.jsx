import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, XCircle, Trophy, Award } from 'lucide-react';
import { calculateScore, getPerformanceMessage } from '../utils/scoring';
import { saveScore, saveProgress } from '../utils/storage';

export default function Quiz({ user, course, module, onBack, onComplete }) {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [showResults, setShowResults] = useState(false);
    const [results, setResults] = useState(null);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showFeedback, setShowFeedback] = useState(false);
    const [startTime] = useState(Date.now());
    const [newAchievements, setNewAchievements] = useState([]);
    const [isSaving, setIsSaving] = useState(false);

    // El módulo ahora viene con el quiz cargado desde la API en CourseViewer
    if (!module || !module.quiz || !module.quiz.questions) {
        return (
            <div className="container text-center py-5">
                <p>Cargando preguntas del cuestionario...</p>
                <button className="btn btn-secondary mt-3" onClick={onBack}>Volver</button>
            </div>
        );
    }

    const questions = module.quiz.questions;
    const question = questions[currentQuestion];

    const handleSelectAnswer = (optionIndex) => {
        if (showFeedback) return;

        setSelectedAnswer(optionIndex);
        setShowFeedback(true);

        const newAnswers = { ...answers, [currentQuestion]: optionIndex };
        setAnswers(newAnswers);

        setTimeout(async () => {
            if (currentQuestion < questions.length - 1) {
                setCurrentQuestion(currentQuestion + 1);
                setSelectedAnswer(null);
                setShowFeedback(false);
            } else {
                await finishQuiz(newAnswers);
            }
        }, 1500);
    };

    const finishQuiz = async (finalAnswers) => {
        setIsSaving(true);
        const score = calculateScore(finalAnswers, questions);
        setResults(score);

        const durationSeconds = Math.floor((Date.now() - startTime) / 1000);

        try {
            // Guardar en backend (storage.js ahora llama a la API)
            const unlocked = await saveScore(
                user.username,
                course.id,
                module.id,
                score.earnedPoints,
                score.totalPoints,
                durationSeconds
            );
            await saveProgress(course.id, module.id);

            setNewAchievements(unlocked || []);
            setShowResults(true);
        } catch (error) {
            console.error('Error saving quiz results:', error);
            setShowResults(true); // Mostrar resultados incluso si falló el guardado
        } finally {
            setIsSaving(false);
        }
    };

    if (isSaving) {
        return (
            <div className="container flex-center" style={{ height: '50vh', flexDirection: 'column' }}>
                <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                    <Trophy size={64} color="#ffd700" />
                </motion.div>
                <p className="mt-3">Procesando tus resultados y evaluando logros...</p>
            </div>
        );
    }

    if (showResults && results) {
        const performance = getPerformanceMessage(results.percentage);

        return (
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card"
                    style={{ maxWidth: '700px', margin: '0 auto', textAlign: 'center' }}
                >
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
                        <Trophy size={80} style={{ color: performance.color, margin: '0 auto 1rem' }} />
                    </motion.div>

                    <h1 className="mb-2">{performance.title}</h1>
                    <p className="mb-4">{performance.message}</p>

                    <div className="grid grid-2 mb-4">
                        <div className="glass-card" style={{ borderBottom: `4px solid ${performance.color}` }}>
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: performance.color }}>
                                {results.percentage}%
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Puntuación</p>
                        </div>
                        <div className="glass-card" style={{ borderBottom: '4px solid #4facfe' }}>
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#4facfe' }}>
                                {results.correctAnswers}/{results.totalQuestions}
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Correctas</p>
                        </div>
                    </div>

                    {newAchievements.length > 0 && (
                        <motion.div
                            className="glass-card mb-4"
                            style={{ background: 'rgba(255, 215, 0, 0.1)', border: '1px dashed #ffd700' }}
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                        >
                            <h3 className="flex-center gap-2 mb-3" style={{ color: '#ffd700' }}>
                                <Award /> ¡Nuevos Logros Desbloqueados!
                            </h3>
                            <div className="flex-center gap-3 flex-wrap">
                                {newAchievements.map(id => (
                                    <div key={id} className="badge-pill" style={{ background: '#ffd700', color: '#000', padding: '0.5rem 1rem', borderRadius: '2rem', fontWeight: 'bold' }}>
                                        {id.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    <div className="flex-center gap-3">
                        <button className="btn btn-secondary" onClick={onBack}>
                            <ArrowLeft size={20} /> Volver
                        </button>
                        <button className="btn btn-primary" onClick={() => onComplete(results)}>
                            Continuar 🏆
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="container">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <button className="btn btn-secondary mb-3" onClick={onBack}>
                    <ArrowLeft size={20} /> Salir del Quiz
                </button>

                <div className="glass-card">
                    <div className="mb-4">
                        <div className="flex-between mb-2">
                            <span style={{ color: 'var(--text-secondary)' }}>
                                Pregunta {currentQuestion + 1} de {questions.length}
                            </span>
                            <span style={{ fontWeight: 'bold', color: '#ffd700' }}>
                                {question.points} puntos
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }} />
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentQuestion}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <h3 className="mb-4" style={{ fontSize: '1.4rem' }}>{question.question}</h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {question.options.map((option, index) => {
                                    const isSelected = selectedAnswer === index;
                                    const isCorrectAnswer = index === question.correctAnswer;
                                    const showCorrect = showFeedback && isCorrectAnswer;
                                    const showIncorrect = showFeedback && isSelected && !isCorrectAnswer;

                                    return (
                                        <button
                                            key={index}
                                            className={`quiz-option ${showCorrect ? 'correct' : ''} ${showIncorrect ? 'incorrect' : ''} ${isSelected && !showFeedback ? 'selected' : ''}`}
                                            onClick={() => handleSelectAnswer(index)}
                                            disabled={showFeedback}
                                        >
                                            <div className="flex-between">
                                                <span>{option}</span>
                                                {showCorrect && <CheckCircle size={24} color="#00f2fe" />}
                                                {showIncorrect && <XCircle size={24} color="#f5576c" />}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>
            <style>{`
                .quiz-option {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    color: white;
                    padding: 1.25rem;
                    border-radius: var(--radius-md);
                    text-align: left;
                    cursor: pointer;
                    transition: all 0.2s;
                    font-size: 1rem;
                }
                .quiz-option:hover:not(:disabled) { background: rgba(255, 255, 255, 0.1); transform: translateX(5px); }
                .quiz-option.selected { border-color: var(--primary); background: rgba(102, 126, 234, 0.1); }
                .quiz-option.correct { border-color: #00f2fe; background: rgba(0, 242, 254, 0.1); }
                .quiz-option.incorrect { border-color: #f5576c; background: rgba(245, 87, 108, 0.1); }
            `}</style>
        </div>
    );
}
