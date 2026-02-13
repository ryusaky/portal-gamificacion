// Calculate quiz score
export const calculateScore = (answers, questions) => {
    let correctAnswers = 0;
    let totalPoints = 0;
    let earnedPoints = 0;

    questions.forEach((question, index) => {
        totalPoints += question.points;

        if (answers[index] === question.correctAnswer) {
            correctAnswers++;
            earnedPoints += question.points;
        }
    });

    return {
        correctAnswers,
        totalQuestions: questions.length,
        earnedPoints,
        totalPoints,
        percentage: Math.round((earnedPoints / totalPoints) * 100)
    };
};

// Get performance message based on score
export const getPerformanceMessage = (percentage) => {
    if (percentage === 100) {
        return {
            title: '¡Perfecto! 🎉',
            message: '¡Excelente trabajo! Has dominado completamente este módulo.',
            color: '#ffd700'
        };
    } else if (percentage >= 80) {
        return {
            title: '¡Muy Bien! 🌟',
            message: 'Gran desempeño. Tienes un sólido entendimiento del tema.',
            color: '#4facfe'
        };
    } else if (percentage >= 60) {
        return {
            title: 'Buen Trabajo 👍',
            message: 'Vas por buen camino. Considera revisar algunos conceptos.',
            color: '#667eea'
        };
    } else {
        return {
            title: 'Sigue Intentando 💪',
            message: 'Te recomendamos revisar el material y volver a intentarlo.',
            color: '#f5576c'
        };
    }
};

// Get medal/badge based on rank
export const getRankBadge = (rank) => {
    if (rank === 1) {
        return {
            icon: '🥇',
            label: 'Oro',
            color: '#ffd700',
            gradient: 'linear-gradient(135deg, #ffd700 0%, #ffed4e 100%)'
        };
    } else if (rank === 2) {
        return {
            icon: '🥈',
            label: 'Plata',
            color: '#c0c0c0',
            gradient: 'linear-gradient(135deg, #c0c0c0 0%, #e8e8e8 100%)'
        };
    } else if (rank === 3) {
        return {
            icon: '🥉',
            label: 'Bronce',
            color: '#cd7f32',
            gradient: 'linear-gradient(135deg, #cd7f32 0%, #e89a5e 100%)'
        };
    } else {
        return {
            icon: '🏅',
            label: `#${rank}`,
            color: '#667eea',
            gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        };
    }
};

// Format time ago
export const timeAgo = (timestamp) => {
    const now = new Date();
    const past = new Date(timestamp);
    const diffInSeconds = Math.floor((now - past) / 1000);

    if (diffInSeconds < 60) {
        return 'Hace un momento';
    } else if (diffInSeconds < 3600) {
        const minutes = Math.floor(diffInSeconds / 60);
        return `Hace ${minutes} ${minutes === 1 ? 'minuto' : 'minutos'}`;
    } else if (diffInSeconds < 86400) {
        const hours = Math.floor(diffInSeconds / 3600);
        return `Hace ${hours} ${hours === 1 ? 'hora' : 'horas'}`;
    } else {
        const days = Math.floor(diffInSeconds / 86400);
        return `Hace ${days} ${days === 1 ? 'día' : 'días'}`;
    }
};
