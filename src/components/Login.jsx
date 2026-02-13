import { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, User, Lock, AlertCircle, Mail } from 'lucide-react';
import { login as loginAPI, resendVerification } from '../utils/api';

export default function Login({ onLoginSuccess, onSwitchToRegister }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [needsVerification, setNeedsVerification] = useState(false);
    const [userEmail, setUserEmail] = useState('');
    const [resendLoading, setResendLoading] = useState(false);
    const [resendMessage, setResendMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setNeedsVerification(false);
        setResendMessage('');
        setLoading(true);

        if (!username || !password) {
            setError('Usuario y contraseña son obligatorios');
            setLoading(false);
            return;
        }

        try {
            const result = await loginAPI(username, password);

            if (result.success) {
                onLoginSuccess(result.user, result.token);
            }
        } catch (err) {
            const errorMessage = err.message || 'Error al iniciar sesión';
            setError(errorMessage);

            // Check if error is about verification
            if (errorMessage.includes('verifica tu cuenta')) {
                setNeedsVerification(true);
                // Try to extract email from error if available
                // In a real scenario, the backend would return this info
            }
        }

        setLoading(false);
    };

    const handleResendVerification = async () => {
        if (!userEmail) {
            setError('Por favor ingresa tu email para reenviar la verificación');
            return;
        }

        setResendLoading(true);
        setResendMessage('');
        setError('');

        try {
            const result = await resendVerification(userEmail);
            if (result.success) {
                setResendMessage('✅ Email de verificación reenviado. Revisa tu bandeja de entrada.');
            }
        } catch (err) {
            setError(err.message || 'Error al reenviar email');
        }

        setResendLoading(false);
    };

    return (
        <div className="flex-center" style={{ minHeight: '100vh' }}>
            <motion.div
                className="glass-card"
                style={{ maxWidth: '450px', width: '100%' }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
            >
                <motion.div
                    className="text-center mb-4"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring' }}
                >
                    <div
                        style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            background: 'var(--primary-gradient)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 1rem',
                            boxShadow: 'var(--shadow-glow)'
                        }}
                    >
                        <LogIn size={40} color="white" />
                    </div>
                    <h1 className="mb-2">Iniciar Sesión</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Accede a tu cuenta de capacitación
                    </p>
                </motion.div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card mb-3"
                        style={{
                            background: 'rgba(245, 87, 108, 0.1)',
                            border: '1px solid rgba(245, 87, 108, 0.3)',
                            padding: '1rem'
                        }}
                    >
                        <div className="flex" style={{ alignItems: 'center', gap: '0.75rem' }}>
                            <AlertCircle size={20} color="#f5576c" />
                            <span style={{ color: '#f5576c' }}>{error}</span>
                        </div>
                    </motion.div>
                )}

                {resendMessage && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card mb-3"
                        style={{
                            background: 'rgba(0, 242, 254, 0.1)',
                            border: '1px solid rgba(0, 242, 254, 0.3)',
                            padding: '1rem'
                        }}
                    >
                        <div style={{ color: '#00f2fe' }}>{resendMessage}</div>
                    </motion.div>
                )}

                {needsVerification && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card mb-3"
                        style={{
                            background: 'rgba(255, 215, 0, 0.1)',
                            border: '1px solid rgba(255, 215, 0, 0.3)',
                            padding: '1rem'
                        }}
                    >
                        <h4 style={{ color: '#ffd700', marginBottom: '0.5rem' }}>
                            Cuenta no verificada
                        </h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                            Ingresa tu email para reenviar el enlace de verificación:
                        </p>
                        <div className="flex" style={{ gap: '0.5rem' }}>
                            <input
                                type="email"
                                className="input-field"
                                placeholder="tu@email.com"
                                value={userEmail}
                                onChange={(e) => setUserEmail(e.target.value)}
                                style={{ flex: 1 }}
                            />
                            <button
                                className="btn btn-primary"
                                onClick={handleResendVerification}
                                disabled={resendLoading}
                            >
                                {resendLoading ? '...' : 'Reenviar'}
                            </button>
                        </div>
                    </motion.div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label
                            htmlFor="username"
                            style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: '500'
                            }}
                        >
                            <User size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
                            Usuario
                        </label>
                        <input
                            id="username"
                            type="text"
                            className="input-field"
                            placeholder="Ingresa tu usuario"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="mb-4">
                        <label
                            htmlFor="password"
                            style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: '500'
                            }}
                        >
                            <Lock size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
                            Contraseña
                        </label>
                        <input
                            id="password"
                            type="password"
                            className="input-field"
                            placeholder="Ingresa tu contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary mb-3"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Iniciando sesión...' : 'Iniciar Sesión 🚀'}
                    </button>

                    <div style={{ textAlign: 'center' }}>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                            ¿No tienes una cuenta?
                        </p>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onSwitchToRegister}
                            style={{ width: '100%' }}
                        >
                            Crear Cuenta Nueva
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
