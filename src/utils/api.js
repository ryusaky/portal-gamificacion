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

// --- CURSOS Y CONTENIDO ---

// Obtener catálogo de cursos
export const getCourses = () => {
    return authFetch('/courses');
};

// Obtener detalle de un módulo (lecciones + quiz)
export const getModuleDetails = (courseSlug, moduleSlug) => {
    return authFetch(`/courses/${courseSlug}/modules/${moduleSlug}`);
};

// --- PROGRESO Y LOGROS ---

// Obtener progreso del usuario
export const getUserProgress = () => {
    return authFetch('/user/progress');
};

// Guardar progreso de módulo
export const saveUserProgress = (courseId, moduleId) => {
    return authFetch('/user/progress', {
        method: 'POST',
        body: JSON.stringify({ courseId, moduleId })
    });
};

// Guardar puntuación de quiz y obtener logros desbloqueados
export const saveUserScore = (scoreData) => {
    return authFetch('/user/scores', {
        method: 'POST',
        body: JSON.stringify(scoreData)
    });
};

// Obtener logros desbloqueados del usuario
export const getUserAchievements = () => {
    return authFetch('/user/achievements');
};

// Obtener estadísticas del usuario
export const getUserStats = () => {
    return authFetch('/user/stats');
};

export const getLeaderboard = () => {
    return authFetch('/user/leaderboard');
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

// --- ADMIN ---
export const getAllUsers = () => {
    return authFetch('/admin/users');
};

export const adminCreateUser = (userData) => {
    return authFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify(userData)
    });
};

export const adminUpdateUser = (userId, updateData) => {
    return authFetch(`/admin/users/${userId}`, {
        method: 'PUT',
        body: JSON.stringify(updateData)
    });
};

export const adminDeleteUser = (userId) => {
    return authFetch(`/admin/users/${userId}`, {
        method: 'DELETE'
    });
};

export const adminAssignCourse = (courseId, userIds) => {
    return authFetch('/admin/assignments', {
        method: 'POST',
        body: JSON.stringify({ courseId, userIds })
    });
};

export const getCourseAssignments = (courseId) => {
    return authFetch(`/admin/assignments/course/${courseId}`);
};

export const adminRemoveAssignment = (userId, courseId) => {
    return authFetch(`/admin/assignments?userId=${userId}&courseId=${courseId}`, {
        method: 'DELETE'
    });
};

export const adminGetCourses = () => {
    return authFetch('/admin/courses');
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
