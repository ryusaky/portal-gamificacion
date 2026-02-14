import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { verifyEmail } from '../utils/api';

export default function VerifyEmail({ token, onVerified }) {
    const [status, setStatus] = useState('loading'); // 'loading', 'success', 'error'
    const [message, setMessage] = useState('');
    const [username, setUsername] = useState('');
    const hasCalled = useRef(false);

    useEffect(() => {
        // Evitar doble llamada en React StrictMode (desarrollo)
        if (hasCalled.current) return;

        const verify = async () => {
            if (!token) {
                setStatus('error');
                setMessage('Token de verificación no encontrado');
                return;
            }

            hasCalled.current = true;

            try {
                const result = await verifyEmail(token);

                if (result.success) {
                    setStatus('success');
                    setMessage(result.message);
                    setUsername(result.username || '');

                    // Redirigir al login después de 3 segundos
                    setTimeout(() => {
                        onVerified();
                    }, 3000);
                }
            } catch (error) {
                setStatus('error');
                setMessage(error.message || 'Error al verificar cuenta');
            }
        };

        verify();
    }, [token, onVerified]);

    return (
        <div className="flex-center" style={{ minHeight: '100vh' }}>
            <motion.div
                className="glass-card"
                style={{ maxWidth: '500px', width: '100%', textAlign: 'center' }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
            >
                {status === 'loading' && (
                    <>
                        <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                            style={{ display: 'inline-block', marginBottom: '1rem' }}
                        >
                            <Loader size={60} color="#00f2fe" />
                        </motion.div>
                        <h2>Verificando tu cuenta...</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>
                            Por favor espera un momento
                        </p>
                    </>
                )}

                {status === 'success' && (
                    <>
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', delay: 0.2 }}
                            style={{ marginBottom: '1rem' }}
                        >
                            <CheckCircle size={80} color="#00f2fe" />
                        </motion.div>
                        <h2 style={{ color: '#00f2fe', marginBottom: '1rem' }}>
                            ¡Cuenta Verificada!
                        </h2>
                        <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>
                            {message}
                        </p>
                        {username && (
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Bienvenido, <strong>{username}</strong>
                            </p>
                        )}
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '1.5rem' }}>
                            Serás redirigido al login en unos segundos...
                        </p>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', delay: 0.2 }}
                            style={{ marginBottom: '1rem' }}
                        >
                            <XCircle size={80} color="#f5576c" />
                        </motion.div>
                        <h2 style={{ color: '#f5576c', marginBottom: '1rem' }}>
                            Error de Verificación
                        </h2>
                        <p style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>
                            {message}
                        </p>
                        <button
                            className="btn btn-primary"
                            onClick={onVerified}
                        >
                            Ir al Login
                        </button>
                    </>
                )}
            </motion.div>
        </div>
    );
}