import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, User, Lock, Mail, AlertCircle, CheckCircle, FileText, CreditCard } from 'lucide-react';
import { register as registerAPI } from '../utils/api';

export default function Register({ onRegisterSuccess, onSwitchToLogin }) {
    const [formData, setFormData] = useState({
        username: '',
        nombres: '',
        apellidos: '',
        dni: '',
        email: '',
        password: '',
        confirmPassword: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setLoading(true);

        // Validar username
        if (formData.username.length < 3) {
            setError('El nombre de usuario debe tener al menos 3 caracteres');
            setLoading(false);
            return;
        }

        // Validar nombres
        if (formData.nombres.trim().length < 2) {
            setError('Los nombres deben tener al menos 2 caracteres');
            setLoading(false);
            return;
        }

        // Validar apellidos
        if (formData.apellidos.trim().length < 2) {
            setError('Los apellidos deben tener al menos 2 caracteres');
            setLoading(false);
            return;
        }

        // Validar DNI (8 dígitos numéricos)
        if (!/^\d{8}$/.test(formData.dni)) {
            setError('El DNI debe tener exactamente 8 dígitos numéricos');
            setLoading(false);
            return;
        }

        // Validar email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            setError('Email inválido');
            setLoading(false);
            return;
        }

        // Validar contraseña
        if (formData.password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres');
            setLoading(false);
            return;
        }

        // Verificar confirmación de contraseña
        if (formData.password !== formData.confirmPassword) {
            setError('Las contraseñas no coinciden');
            setLoading(false);
            return;
        }

        try {
            // Llamar a la API de registro
            const result = await registerAPI({
                username: formData.username,
                nombres: formData.nombres,
                apellidos: formData.apellidos,
                dni: formData.dni,
                email: formData.email,
                password: formData.password
            });

            if (result.success) {
                setSuccessMessage('¡Registro exitoso! Por favor revisa tu email para verificar tu cuenta.');
                // Limpiar formulario
                setFormData({
                    username: '',
                    nombres: '',
                    apellidos: '',
                    dni: '',
                    email: '',
                    password: '',
                    confirmPassword: ''
                });

                // Redirigir al login después de 3 segundos
                setTimeout(() => {
                    onSwitchToLogin();
                }, 3000);
            }
        } catch (err) {
            setError(err.message || 'Error al registrar usuario');
        }

        setLoading(false);
    };

    const passwordStrength = () => {
        if (!formData.password) return null;
        if (formData.password.length < 6) return { label: 'Débil', color: '#f5576c' };
        if (formData.password.length < 10) return { label: 'Media', color: '#ffd700' };
        return { label: 'Fuerte', color: '#00f2fe' };
    };

    const strength = passwordStrength();

    return (
        <div className="flex-center" style={{ minHeight: '100vh', padding: '2rem 1rem' }}>
            <motion.div
                className="glass-card"
                style={{ maxWidth: '550px', width: '100%' }}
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
                            background: 'var(--success-gradient)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 1rem',
                            boxShadow: '0 0 20px rgba(79, 172, 254, 0.3)'
                        }}
                    >
                        <UserPlus size={40} color="white" />
                    </div>
                    <h1 className="mb-2">Crear Cuenta</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Regístrate para comenzar tu capacitación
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

                {successMessage && (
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
                        <div className="flex" style={{ alignItems: 'center', gap: '0.75rem' }}>
                            <CheckCircle size={20} color="#00f2fe" />
                            <span style={{ color: '#00f2fe' }}>{successMessage}</span>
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
                            Usuario *
                        </label>
                        <input
                            id="username"
                            name="username"
                            type="text"
                            className="input-field"
                            placeholder="Elige un nombre de usuario"
                            value={formData.username}
                            onChange={handleChange}
                            required
                            autoFocus
                        />
                        <small style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            Mínimo 3 caracteres
                        </small>
                    </div>

                    <div className="grid grid-2 mb-3">
                        <div>
                            <label
                                htmlFor="nombres"
                                style={{
                                    display: 'block',
                                    marginBottom: '0.5rem',
                                    fontWeight: '500'
                                }}
                            >
                                <FileText size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                Nombres *
                            </label>
                            <input
                                id="nombres"
                                name="nombres"
                                type="text"
                                className="input-field"
                                placeholder="Tus nombres"
                                value={formData.nombres}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="apellidos"
                                style={{
                                    display: 'block',
                                    marginBottom: '0.5rem',
                                    fontWeight: '500'
                                }}
                            >
                                <FileText size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
                                Apellidos *
                            </label>
                            <input
                                id="apellidos"
                                name="apellidos"
                                type="text"
                                className="input-field"
                                placeholder="Tus apellidos"
                                value={formData.apellidos}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-3">
                        <label
                            htmlFor="dni"
                            style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: '500'
                            }}
                        >
                            <CreditCard size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
                            DNI *
                        </label>
                        <input
                            id="dni"
                            name="dni"
                            type="text"
                            className="input-field"
                            placeholder="12345678"
                            value={formData.dni}
                            onChange={handleChange}
                            maxLength="8"
                            pattern="\d{8}"
                            required
                        />
                        <small style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            Exactamente 8 dígitos numéricos
                        </small>
                    </div>

                    <div className="mb-3">
                        <label
                            htmlFor="email"
                            style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: '500'
                            }}
                        >
                            <Mail size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
                            Email *
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            className="input-field"
                            placeholder="tu@email.com"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                        <small style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                            Recibirás un email de verificación
                        </small>
                    </div>

                    <div className="mb-3">
                        <label
                            htmlFor="password"
                            style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: '500'
                            }}
                        >
                            <Lock size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
                            Contraseña *
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            className="input-field"
                            placeholder="Crea una contraseña segura"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                        {strength && (
                            <div className="mt-1">
                                <div className="flex-between mb-1">
                                    <small style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        Fortaleza:
                                    </small>
                                    <small style={{ color: strength.color, fontWeight: 'bold', fontSize: '0.85rem' }}>
                                        {strength.label}
                                    </small>
                                </div>
                                <div className="progress-bar" style={{ height: '4px' }}>
                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: formData.password.length < 6 ? '33%' : formData.password.length < 10 ? '66%' : '100%',
                                            background: strength.color
                                        }}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mb-4">
                        <label
                            htmlFor="confirmPassword"
                            style={{
                                display: 'block',
                                marginBottom: '0.5rem',
                                fontWeight: '500'
                            }}
                        >
                            <Lock size={18} style={{ display: 'inline', marginRight: '0.5rem' }} />
                            Confirmar Contraseña *
                        </label>
                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            className="input-field"
                            placeholder="Confirma tu contraseña"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                        {formData.confirmPassword && (
                            <div className="flex mt-1" style={{ alignItems: 'center', gap: '0.5rem' }}>
                                {formData.password === formData.confirmPassword ? (
                                    <>
                                        <CheckCircle size={16} color="#00f2fe" />
                                        <small style={{ color: '#00f2fe', fontSize: '0.85rem' }}>
                                            Las contraseñas coinciden
                                        </small>
                                    </>
                                ) : (
                                    <>
                                        <AlertCircle size={16} color="#f5576c" />
                                        <small style={{ color: '#f5576c', fontSize: '0.85rem' }}>
                                            Las contraseñas no coinciden
                                        </small>
                                    </>
                                )}
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-success mb-3"
                        style={{ width: '100%' }}
                        disabled={loading}
                    >
                        {loading ? 'Creando cuenta...' : 'Crear Cuenta 🎉'}
                    </button>

                    <div style={{ textAlign: 'center' }}>
                        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                            ¿Ya tienes una cuenta?
                        </p>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onSwitchToLogin}
                            style={{ width: '100%' }}
                        >
                            Iniciar Sesión
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
