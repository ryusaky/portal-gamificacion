// API client para comunicación con el backend

const API_URL = 'http://localhost:3001/api';

// Registro de usuario
export const register = async (userData) => {
    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error al registrar usuario');
        }

        return data;
    } catch (error) {
        throw error;
    }
};

// Login
export const login = async (username, password) => {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error al iniciar sesión');
        }

        return data;
    } catch (error) {
        throw error;
    }
};

// Verificar email
export const verifyEmail = async (token) => {
    try {
        const response = await fetch(`${API_URL}/auth/verify/${token}`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error al verificar email');
        }

        return data;
    } catch (error) {
        throw error;
    }
};

// Reenviar email de verificación
export const resendVerification = async (email) => {
    try {
        const response = await fetch(`${API_URL}/auth/resend-verification`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Error al reenviar email');
        }

        return data;
    } catch (error) {
        throw error;
    }
};

// Guardar token JWT
export const saveToken = (token) => {
    localStorage.setItem('auth_token', token);
};

// Obtener token JWT
export const getToken = () => {
    return localStorage.getItem('auth_token');
};

// Eliminar token JWT
export const removeToken = () => {
    localStorage.removeItem('auth_token');
};

// Verificar si hay token
export const isAuthenticated = () => {
    return !!getToken();
};
