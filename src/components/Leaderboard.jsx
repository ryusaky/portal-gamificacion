import { motion } from 'framer-motion';
import { Trophy, Medal, TrendingUp, Award } from 'lucide-react';
import { getLeaderboard, getUserRank } from '../utils/storage';
import { getRankBadge } from '../utils/scoring';

export default function Leaderboard({ user }) {
    const leaderboard = getLeaderboard(10);
    const userRank = getUserRank(user.name);
    const userInTop10 = userRank && userRank <= 10;

    return (
        <div className="container">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <div className="text-center mb-4">
                    <h1 className="mb-2">
                        <Trophy size={40} style={{ display: 'inline', marginRight: '0.5rem', color: '#ffd700' }} />
                        Ranking de Campeones
                    </h1>
                    <p>Los mejores desempeños en capacitación</p>
                </div>

                {userRank && (
                    <motion.div
                        className="glass-card mb-4"
                        initial={{ scale: 0.9 }}
                        animate={{ scale: 1 }}
                        style={{
                            textAlign: 'center',
                            background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1))',
                            border: '2px solid rgba(102, 126, 234, 0.3)'
                        }}
                    >
                        <h3 className="mb-2">Tu Posición</h3>
                        <div style={{ fontSize: '3rem', fontWeight: 'bold' }}>
                            {getRankBadge(userRank).icon} #{userRank}
                        </div>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            {userRank <= 3
                                ? '¡Excelente trabajo! Estás en el podio 🎉'
                                : userRank <= 10
                                    ? '¡Muy bien! Estás en el top 10 ⭐'
                                    : '¡Sigue aprendiendo para subir en el ranking! 💪'
                            }
                        </p>
                    </motion.div>
                )}

                <div className="glass-card">
                    <h2 className="mb-3 flex" style={{ alignItems: 'center', gap: '0.5rem' }}>
                        <TrendingUp size={28} />
                        Top 10 Mejores Puntajes
                    </h2>

                    {leaderboard.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                            <Award size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                            <p>Aún no hay puntajes registrados.</p>
                            <p>¡Sé el primero en completar una capacitación!</p>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {leaderboard.map((entry, index) => {
                                const rank = index + 1;
                                const badge = getRankBadge(rank);
                                const isCurrentUser = entry.userName === user.name;

                                return (
                                    <motion.div
                                        key={entry.userName}
                                        className="glass-card"
                                        initial={{ opacity: 0, x: -20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: index * 0.05 }}
                                        style={{
                                            background: isCurrentUser
                                                ? 'linear-gradient(135deg, rgba(102, 126, 234, 0.15), rgba(118, 75, 162, 0.15))'
                                                : rank <= 3
                                                    ? `linear-gradient(135deg, ${badge.color}15, ${badge.color}05)`
                                                    : 'var(--bg-card)',
                                            border: isCurrentUser
                                                ? '2px solid rgba(102, 126, 234, 0.5)'
                                                : '1px solid rgba(255, 255, 255, 0.1)',
                                            position: 'relative',
                                            overflow: 'hidden'
                                        }}
                                    >
                                        {rank <= 3 && (
                                            <div
                                                style={{
                                                    position: 'absolute',
                                                    top: 0,
                                                    left: 0,
                                                    width: '4px',
                                                    height: '100%',
                                                    background: badge.gradient
                                                }}
                                            />
                                        )}

                                        <div className="flex-between">
                                            <div className="flex" style={{ alignItems: 'center', gap: '1rem' }}>
                                                <div
                                                    style={{
                                                        width: '50px',
                                                        height: '50px',
                                                        borderRadius: '50%',
                                                        background: badge.gradient,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: '1.5rem',
                                                        fontWeight: 'bold',
                                                        color: rank <= 3 ? '#1a1a2e' : 'white',
                                                        boxShadow: rank <= 3 ? `0 0 20px ${badge.color}40` : 'none'
                                                    }}
                                                >
                                                    {rank <= 3 ? badge.icon : `#${rank}`}
                                                </div>

                                                <div>
                                                    <div className="flex" style={{ alignItems: 'center', gap: '0.5rem' }}>
                                                        <h3 style={{ marginBottom: '0.25rem' }}>
                                                            {entry.userName}
                                                        </h3>
                                                        {isCurrentUser && (
                                                            <span
                                                                className="badge"
                                                                style={{
                                                                    fontSize: '0.7rem',
                                                                    padding: '0.25rem 0.5rem',
                                                                    background: 'var(--primary-gradient)'
                                                                }}
                                                            >
                                                                Tú
                                                            </span>
                                                        )}
                                                    </div>
                                                    <p style={{
                                                        fontSize: '0.85rem',
                                                        color: 'var(--text-secondary)',
                                                        marginBottom: 0
                                                    }}>
                                                        {entry.completedModules} {entry.completedModules === 1 ? 'módulo completado' : 'módulos completados'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div style={{ textAlign: 'right' }}>
                                                <div
                                                    style={{
                                                        fontSize: '1.75rem',
                                                        fontWeight: 'bold',
                                                        background: badge.gradient,
                                                        WebkitBackgroundClip: 'text',
                                                        WebkitTextFillColor: 'transparent'
                                                    }}
                                                >
                                                    {entry.totalScore}
                                                </div>
                                                <p style={{
                                                    fontSize: '0.85rem',
                                                    color: 'var(--text-secondary)',
                                                    marginBottom: 0
                                                }}>
                                                    {entry.percentage}% promedio
                                                </p>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {!userInTop10 && userRank && leaderboard.length >= 10 && (
                    <motion.div
                        className="glass-card mt-3"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{ textAlign: 'center' }}
                    >
                        <p style={{ color: 'var(--text-secondary)' }}>
                            💡 <strong>Consejo:</strong> Completa más módulos con altas calificaciones para subir en el ranking
                        </p>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
}
