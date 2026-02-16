import { motion } from 'framer-motion';
import { Award, Star, Trophy, Shield, Users, CheckCircle, Zap, BookOpen, Moon, Sun, Flame } from 'lucide-react';

const iconMap = {
    award: Award,
    star: Star,
    trophy: Trophy,
    shield: Shield,
    users: Users,
    'check-circle': CheckCircle,
    zap: Zap,
    'book-open': BookOpen,
    moon: Moon,
    sun: Sun,
    flame: Flame
};

export default function AchievementBadge({ achievement, unlocked = false, showAnimation = false }) {
    const Icon = iconMap[achievement.icon] || Award;
    const hasImage = !!achievement.image;

    return (
        <motion.div
            className="glass-card"
            style={{
                textAlign: 'center',
                opacity: unlocked ? 1 : 0.4,
                position: 'relative',
                overflow: 'hidden',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                transition: 'all 0.3s ease'
            }}
            whileHover={unlocked ? { y: -5, boxShadow: `0 10px 30px ${achievement.color}20` } : {}}
            initial={showAnimation ? { scale: 0, rotate: -180 } : false}
            animate={showAnimation ? { scale: 1, rotate: 0 } : false}
            transition={showAnimation ? { type: 'spring', duration: 0.8 } : false}
        >
            {unlocked && (
                <div
                    style={{
                        position: 'absolute',
                        top: '0.75rem',
                        right: '0.75rem',
                        width: '28px',
                        height: '28px',
                        borderRadius: '50%',
                        background: 'var(--success-gradient)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 2,
                        boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                    }}
                >
                    <CheckCircle size={18} color="white" />
                </div>
            )}

            <div
                style={{
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    background: unlocked
                        ? `linear-gradient(135deg, ${achievement.color}20, ${achievement.color}10)`
                        : 'var(--bg-card)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                    position: 'relative',
                    border: unlocked ? `2px solid ${achievement.color}40` : '2px solid rgba(255, 255, 255, 0.05)',
                    transition: 'all 0.3s ease'
                }}
            >
                {unlocked && hasImage ? (
                    <motion.img
                        src={achievement.image}
                        alt={achievement.title}
                        style={{
                            width: '80%',
                            height: '80%',
                            objectFit: 'contain',
                            filter: 'drop-shadow(0 5px 15px rgba(0,0,0,0.2))'
                        }}
                        initial={{ scale: 0.8 }}
                        animate={{ scale: 1 }}
                    />
                ) : (
                    <Icon size={48} color={unlocked ? achievement.color : 'var(--text-muted)'} />
                )}

                {unlocked && (
                    <div style={{
                        position: 'absolute',
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        boxShadow: `inset 0 0 20px ${achievement.color}30`,
                        pointerEvents: 'none'
                    }} />
                )}
            </div>

            <h4 style={{ marginBottom: '0.5rem', color: unlocked ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                {achievement.title}
            </h4>
            <p style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                marginBottom: 0
            }}>
                {achievement.description}
            </p>

            {!unlocked && (
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0, 0, 0, 0.3)',
                        backdropFilter: 'blur(2px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '3rem'
                    }}
                >
                    🔒
                </div>
            )}
        </motion.div>
    );
}
