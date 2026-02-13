import { motion } from 'framer-motion';
import { Users, Shield, CheckCircle, Lock } from 'lucide-react';
import { getProgress } from '../utils/storage';

const iconMap = {
    users: Users,
    shield: Shield
};

export default function CourseList({ courses, onSelectCourse }) {
    const progress = getProgress();

    const getCourseProgress = (course) => {
        const courseProgress = progress[course.id] || {};
        const completedModules = Object.values(courseProgress).filter(m => m.completed).length;
        const totalModules = course.modules.length;
        return {
            completed: completedModules,
            total: totalModules,
            percentage: totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0
        };
    };

    return (
        <div className="container">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="mb-2">Capacitaciones Disponibles</h1>
                <p className="mb-4">Selecciona una capacitación para comenzar tu aprendizaje</p>

                <div className="grid grid-2">
                    {courses.map((course, index) => {
                        const Icon = iconMap[course.icon] || Users;
                        const courseProgress = getCourseProgress(course);

                        return (
                            <motion.div
                                key={course.id}
                                className="glass-card"
                                style={{ cursor: 'pointer' }}
                                onClick={() => onSelectCourse(course)}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                            >
                                <div className="flex-between mb-3">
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
                                        <Icon size={32} color="white" />
                                    </div>
                                    {courseProgress.percentage === 100 && (
                                        <div className="badge badge-gold">
                                            <CheckCircle size={16} />
                                            Completado
                                        </div>
                                    )}
                                </div>

                                <h3 className="mb-2">{course.title}</h3>
                                <p className="mb-3" style={{ fontSize: '0.9rem' }}>
                                    {course.description}
                                </p>

                                <div className="mb-2">
                                    <div className="flex-between mb-1">
                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                            Progreso
                                        </span>
                                        <span style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                                            {courseProgress.completed}/{courseProgress.total} módulos
                                        </span>
                                    </div>
                                    <div className="progress-bar">
                                        <motion.div
                                            className="progress-fill"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${courseProgress.percentage}%` }}
                                            transition={{ duration: 1, delay: index * 0.1 + 0.3 }}
                                        />
                                    </div>
                                </div>

                                <div style={{
                                    marginTop: '1rem',
                                    display: 'flex',
                                    gap: '0.5rem',
                                    flexWrap: 'wrap'
                                }}>
                                    {course.modules.map(module => {
                                        const isCompleted = progress[course.id]?.[module.id]?.completed;
                                        return (
                                            <div
                                                key={module.id}
                                                className="badge"
                                                style={{
                                                    background: isCompleted
                                                        ? `linear-gradient(135deg, ${course.color}, ${course.color}dd)`
                                                        : 'var(--bg-card)',
                                                    fontSize: '0.75rem',
                                                    padding: '0.25rem 0.75rem'
                                                }}
                                            >
                                                {isCompleted ? <CheckCircle size={12} /> : <Lock size={12} />}
                                                {module.title}
                                            </div>
                                        );
                                    })}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </motion.div>
        </div>
    );
}
