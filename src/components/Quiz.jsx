import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, CheckCircle, XCircle, Trophy } from 'lucide-react';
import { calculateScore, getPerformanceMessage } from '../utils/scoring';
import { saveScore, saveProgress, checkAchievements } from '../utils/storage';

export default function Quiz({ user, course, module, onBack, onComplete }) {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answers, setAnswers] = useState({});
    const [showResults, setShowResults] = useState(false);
    const [results, setResults] = useState(null);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [showFeedback, setShowFeedback] = useState(false);

    const questions = module.quiz.questions;
    const question = questions[currentQuestion];

    const handleSelectAnswer = (optionIndex) => {
        if (showFeedback) return; // Prevent changing answer after feedback

        setSelectedAnswer(optionIndex);
        setShowFeedback(true);

        // Save answer
        const newAnswers = { ...answers, [currentQuestion]: optionIndex };
        setAnswers(newAnswers);

        // Auto-advance after showing feedback
        setTimeout(() => {
            if (currentQuestion < questions.length - 1) {
                setCurrentQuestion(currentQuestion + 1);
                setSelectedAnswer(null);
                setShowFeedback(false);
            } else {
                // Calculate and show results
                const score = calculateScore(newAnswers, questions);
                setResults(score);

                // Save score and progress
                saveScore(user.name, course.id, module.id, score.earnedPoints, score.totalPoints);
                saveProgress(course.id, module.id, true);

                // Check for new achievements
                const newAchievements = checkAchievements(user.name);

                setShowResults(true);
            }
        }, 2000);
    };

    const isCorrect = selectedAnswer === question.correctAnswer;

    if (showResults && results) {
        const performance = getPerformanceMessage(results.percentage);

        return (
            <div className="container">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card"
                    style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: 'spring' }}
                    >
                        <Trophy size={80} style={{ color: performance.color, margin: '0 auto 1rem' }} />
                    </motion.div>

                    <h1 className="mb-2">{performance.title}</h1>
                    <p className="mb-4">{performance.message}</p>

                    <div className="grid grid-2 mb-4">
                        <div className="glass-card">
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: performance.color }}>
                                {results.percentage}%
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Puntuación
                            </p>
                        </div>
                        <div className="glass-card">
                            <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#4facfe' }}>
                                {results.correctAnswers}/{results.totalQuestions}
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Respuestas Correctas
                            </p>
                        </div>
                    </div>

                    <div className="glass-card mb-4" style={{ textAlign: 'left' }}>
                        <h3 className="mb-2">Detalles</h3>
                        <div className="flex-between mb-1">
                            <span>Puntos Obtenidos:</span>
                            <strong>{results.earnedPoints} / {results.totalPoints}</strong>
                        </div>
                        <div className="flex-between">
                            <span>Módulo:</span>
                            <strong>{module.title}</strong>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <button
                            className="btn btn-secondary"
                            onClick={onBack}
                        >
                            <ArrowLeft size={20} /> Volver a Cursos
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={() => onComplete(results)}
                        >
                            Ver Ranking 🏆
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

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
                    <div className="mb-3">
                        <h2 className="mb-2">Cuestionario: {module.title}</h2>
                        <div className="flex-between mb-2">
                            <span style={{ color: 'var(--text-secondary)' }}>
                                Pregunta {currentQuestion + 1} de {questions.length}
                            </span>
                            <span style={{ fontWeight: 'bold', color: '#ffd700' }}>
                                {question.points} puntos
                            </span>
                        </div>
                        <div className="progress-bar">
                            <div
                                className="progress-fill"
                                style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }}
                            />
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentQuestion}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <h3 className="mb-4">{question.question}</h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {question.options.map((option, index) => {
                                    const isSelected = selectedAnswer === index;
                                    const isCorrectAnswer = index === question.correctAnswer;
                                    const showCorrect = showFeedback && isCorrectAnswer;
                                    const showIncorrect = showFeedback && isSelected && !isCorrectAnswer;

                                    return (
                                        <motion.button
                                            key={index}
                                            className="glass-card"
                                            onClick={() => handleSelectAnswer(index)}
                                            disabled={showFeedback}
                                            style={{
                                                cursor: showFeedback ? 'default' : 'pointer',
                                                border: showCorrect
                                                    ? '2px solid #00f2fe'
                                                    : showIncorrect
                                                        ? '2px solid #f5576c'
                                                        : isSelected
                                                            ? '2px solid #667eea'
                                                            : '1px solid rgba(255, 255, 255, 0.1)',
                                                background: showCorrect
                                                    ? 'rgba(0, 242, 254, 0.1)'
                                                    : showIncorrect
                                                        ? 'rgba(245, 87, 108, 0.1)'
                                                        : 'var(--bg-card)',
                                                textAlign: 'left',
                                                padding: '1.25rem',
                                                transition: 'all 0.3s ease'
                                            }}
                                            whileHover={!showFeedback ? { scale: 1.02 } : {}}
                                            whileTap={!showFeedback ? { scale: 0.98 } : {}}
                                        >
                                            <div className="flex-between">
                                                <span>{option}</span>
                                                {showCorrect && (
                                                    <motion.div
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                    >
                                                        <CheckCircle size={24} color="#00f2fe" />
                                                    </motion.div>
                                                )}
                                                {showIncorrect && (
                                                    <motion.div
                                                        initial={{ scale: 0 }}
                                                        animate={{ scale: 1 }}
                                                    >
                                                        <XCircle size={24} color="#f5576c" />
                                                    </motion.div>
                                                )}
                                            </div>
                                        </motion.button>
                                    );
                                })}
                            </div>

                            {showFeedback && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mt-3"
                                    style={{
                                        padding: '1rem',
                                        borderRadius: 'var(--radius-md)',
                                        background: isCorrect
                                            ? 'rgba(0, 242, 254, 0.1)'
                                            : 'rgba(245, 87, 108, 0.1)',
                                        border: `1px solid ${isCorrect ? '#00f2fe' : '#f5576c'}`
                                    }}
                                >
                                    <strong style={{ color: isCorrect ? '#00f2fe' : '#f5576c' }}>
                                        {isCorrect ? '¡Correcto! ✓' : 'Incorrecto ✗'}
                                    </strong>
                                    {!isCorrect && (
                                        <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>
                                            La respuesta correcta es: {question.options[question.correctAnswer]}
                                        </p>
                                    )}
                                </motion.div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
