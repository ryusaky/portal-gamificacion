// Storage keys for authentication
const AUTH_KEYS = {
    USERS: 'training_users',
    SESSION: 'training_session',
    REMEMBER: 'training_remember'
};

// Simple hash function (for demo purposes - in production use bcrypt or similar)
const hashPassword = (password) => {
    // Simple hash using btoa and some scrambling
    // NOTE: This is NOT cryptographically secure - use a proper library in production
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return btoa(hash.toString() + password.length);
};

// Generate unique ID
const generateId = () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Generate session token
const generateToken = () => {
    return Array.from({ length: 32 }, () =>
        Math.random().toString(36).charAt(2)
    ).join('');
};

// Get all registered users
export const getUsers = () => {
    const users = localStorage.getItem(AUTH_KEYS.USERS);
    return users ? JSON.parse(users) : [];
};

// Save users
const saveUsers = (users) => {
    localStorage.setItem(AUTH_KEYS.USERS, JSON.stringify(users));
};

// Register new user
export const registerUser = (username, password, email = '') => {
    const users = getUsers();

    // Check if username already exists
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
        return { success: false, error: 'El nombre de usuario ya está en uso' };
    }

    // Validate password strength
    if (password.length < 6) {
        return { success: false, error: 'La contraseña debe tener al menos 6 caracteres' };
    }

    // Create new user
    const newUser = {
        id: generateId(),
        username,
        passwordHash: hashPassword(password),
        email,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    return { success: true, user: { id: newUser.id, username: newUser.username } };
};

// Login user
export const loginUser = (username, password, rememberMe = false) => {
    const users = getUsers();

    // Find user
    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());

    if (!user) {
        return { success: false, error: 'Usuario no encontrado' };
    }

    // Verify password
    const passwordHash = hashPassword(password);
    if (user.passwordHash !== passwordHash) {
        return { success: false, error: 'Contraseña incorrecta' };
    }

    // Create session
    const session = {
        token: generateToken(),
        userId: user.id,
        username: user.username,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours
        rememberMe
    };

    // Save session
    if (rememberMe) {
        localStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(session));
        localStorage.setItem(AUTH_KEYS.REMEMBER, 'true');
    } else {
        sessionStorage.setItem(AUTH_KEYS.SESSION, JSON.stringify(session));
        localStorage.removeItem(AUTH_KEYS.REMEMBER);
    }

    return {
        success: true,
        user: { id: user.id, username: user.username },
        token: session.token
    };
};

// Get current session
export const getCurrentSession = () => {
    // Check if "remember me" was enabled
    const remember = localStorage.getItem(AUTH_KEYS.REMEMBER);

    let sessionData;
    if (remember === 'true') {
        sessionData = localStorage.getItem(AUTH_KEYS.SESSION);
    } else {
        sessionData = sessionStorage.getItem(AUTH_KEYS.SESSION);
    }

    if (!sessionData) {
        return null;
    }

    const session = JSON.parse(sessionData);

    // Check if session expired
    if (new Date(session.expiresAt) < new Date()) {
        logoutUser();
        return null;
    }

    return session;
};

// Check if user is authenticated
export const isAuthenticated = () => {
    return getCurrentSession() !== null;
};

// Get current user
export const getCurrentUser = () => {
    const session = getCurrentSession();
    if (!session) {
        return null;
    }

    return {
        id: session.userId,
        username: session.username
    };
};

// Logout user
export const logoutUser = () => {
    localStorage.removeItem(AUTH_KEYS.SESSION);
    sessionStorage.removeItem(AUTH_KEYS.SESSION);
    localStorage.removeItem(AUTH_KEYS.REMEMBER);
};

// Validate username
export const validateUsername = (username) => {
    if (!username || username.trim().length < 3) {
        return 'El nombre de usuario debe tener al menos 3 caracteres';
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        return 'El nombre de usuario solo puede contener letras, números y guiones bajos';
    }
    return null;
};

// Validate password
export const validatePassword = (password) => {
    if (!password || password.length < 6) {
        return 'La contraseña debe tener al menos 6 caracteres';
    }
    return null;
};

// Check if username is available
export const isUsernameAvailable = (username) => {
    const users = getUsers();
    return !users.find(u => u.username.toLowerCase() === username.toLowerCase());
};
