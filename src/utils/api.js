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

        // Guardar token y datos automáticamente
        if (data.token) {
            saveToken(data.token);
            saveUserData(data.user);
        }

        return data;
    } catch (error) {
        throw error;
    }
};

// Wrapper para fetch con autenticación
export const authFetch = async (endpoint, options = {}) => {
    const token = getToken();

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    if (response.status === 401) {
        removeToken();
        window.location.href = '/login';
        throw new Error('Sesión expirada');
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Error en la petición');
    }

    return data;
};

// Obtener perfil (ejemplo de uso)
export const getUserProfile = () => {
    return authFetch('/user/profile');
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

// Guardar información del usuario
export const saveUserData = (user) => {
    localStorage.setItem('user_data', JSON.stringify(user));
};

// Obtener información del usuario
export const getUserData = () => {
    const data = localStorage.getItem('user_data');
    return data ? JSON.parse(data) : null;
};

// Admin: Obtener todos los usuarios
export const getAllUsers = () => {
    return authFetch('/admin/users');
};

// Admin: Crear usuario
export const adminCreateUser = (userData) => {
    return authFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify(userData)
    });
};

// Admin: Actualizar usuario
export const adminUpdateUser = (id, data) => {
    return authFetch(`/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
    });
};

// Admin: Eliminar usuario
export const adminDeleteUser = (id) => {
    return authFetch(`/admin/users/${id}`, {
        method: 'DELETE'
    });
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
