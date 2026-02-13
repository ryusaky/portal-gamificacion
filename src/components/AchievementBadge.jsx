import { motion } from 'framer-motion';
import { Award, Star, Trophy, Shield, Users, CheckCircle } from 'lucide-react';

const iconMap = {
    award: Award,
    star: Star,
    trophy: Trophy,
    shield: Shield,
    users: Users,
    'check-circle': CheckCircle
};

export default function AchievementBadge({ achievement, unlocked = false, showAnimation = false }) {
    const Icon = iconMap[achievement.icon] || Award;

    return (
        <motion.div
            className="glass-card"
            style={{
                textAlign: 'center',
                opacity: unlocked ? 1 : 0.4,
                position: 'relative',
                overflow: 'hidden'
            }}
            initial={showAnimation ? { scale: 0, rotate: -180 } : false}
            animate={showAnimation ? { scale: 1, rotate: 0 } : false}
            transition={showAnimation ? { type: 'spring', duration: 0.8 } : false}
        >
            {unlocked && (
                <div
                    style={{
                        position: 'absolute',
                        top: '0.5rem',
                        right: '0.5rem',
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'var(--success-gradient)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <CheckCircle size={16} color="white" />
                </div>
            )}

            <div
                style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    background: unlocked
                        ? `linear-gradient(135deg, ${achievement.color}, ${achievement.color}dd)`
                        : 'var(--bg-card)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    margin: '0 auto 1rem',
                    boxShadow: unlocked ? `0 0 30px ${achievement.color}40` : 'none',
                    border: unlocked ? `2px solid ${achievement.color}` : '2px solid rgba(255, 255, 255, 0.1)'
                }}
            >
                <Icon size={40} color={unlocked ? 'white' : 'var(--text-muted)'} />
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
