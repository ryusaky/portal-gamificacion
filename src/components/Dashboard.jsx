import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Target, Award, TrendingUp, Loader } from 'lucide-react';
import { getUserStats } from '../utils/api';

export default function Dashboard({ user, onNavigate }) {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                const data = await getUserStats();
                setStats(data.stats);
            } catch (error) {
                console.error('Error fetching stats:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) {
        return (
            <div className="container flex-center" style={{ height: '50vh' }}>
                <Loader className="animate-spin" size={48} color="var(--primary)" />
            </div>
        );
    }

    const statCards = [
        {
            icon: Target,
            label: 'Módulos Completados',
            value: stats?.completedModules || 0,
            color: '#667eea'
        },
        {
            icon: TrendingUp,
            label: 'Promedio General',
            value: `${stats?.averagePercentage || 0}%`,
            color: '#4facfe'
        },
        {
            icon: Award,
            label: 'Insignias Desbloqueadas',
            value: stats?.achievementsUnlocked || 0,
            color: '#ffd700'
        },
        {
            icon: Trophy,
            label: 'Posición en Ranking',
            value: stats?.rank ? `#${stats.rank}` : 'N/A',
            color: '#f5576c'
        }
    ];

    return (
        <div className="container">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <h1 className="mb-2">¡Hola, <span className="text-gradient">{user.username}</span>! 👋</h1>
                <p className="mb-4">Continúa tu camino de aprendizaje y desarrollo profesional</p>

                <div className="grid grid-2 mb-4">
                    {statCards.map((stat, index) => (
                        <motion.div
                            key={stat.label}
                            className="glass-card"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <div className="flex-between mb-2">
                                <stat.icon size={32} style={{ color: stat.color }} />
                                <span style={{
                                    fontSize: '2rem',
                                    fontWeight: 'bold',
                                    background: `linear-gradient(135deg, ${stat.color}, ${stat.color}dd)`,
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent'
                                }}>
                                    {stat.value}
                                </span>
                            </div>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{stat.label}</p>
                        </motion.div>
                    ))}
                </div>

                <div className="glass-card">
                    <h2 className="mb-3">Acciones Rápidas</h2>
                    <div className="grid grid-2" style={{ gap: '1rem' }}>
                        <button className="btn btn-primary" onClick={() => onNavigate('courses')}>📚 Ver Capacitaciones</button>
                        <button className="btn btn-secondary" onClick={() => onNavigate('leaderboard')}>🏆 Ver Ranking</button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
