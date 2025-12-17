import { createContext, useState, useContext, useEffect } from 'react';
import api from '../api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Auto-logout Monitor
    const monitorSession = (token) => {
        if (!token) return;
        try {
            // Manual JWT Decode to get expiration
            const payload = JSON.parse(atob(token.split('.')[1]));
            const expTime = payload.exp * 1000; // to ms
            const now = Date.now();
            const timeLeft = expTime - now;

            if (timeLeft <= 0) {
                console.warn('Session expired immediately upon check.');
                logout();
            } else {
                console.log(`Session valid. Expires in ${Math.round(timeLeft / 1000)}s`);

                // Clear any existing timers if we were to store them, but simple timeout is okay for this scope
                // Set timeout to auto-logout
                setTimeout(() => {
                    console.warn('Session time limit reached. Logging out.');
                    logout();
                }, timeLeft);
            }
        } catch (e) {
            console.error('Failed to parse token for session monitoring', e);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        if (token && storedUser) {
            setUser(JSON.parse(storedUser));
            monitorSession(token); // Start monitor on load
        }
        setLoading(false);

        // Continuous check (optional backup)
        const interval = setInterval(() => {
            const currentToken = localStorage.getItem('token');
            if (currentToken) monitorSession(currentToken);
        }, 60000); // Check every minute just in case

        return () => clearInterval(interval);
    }, []);

    const login = async (identifier, password) => {
        try {
            const response = await api.post('/auth/login', { username: identifier, password });
            const userData = response.data;
            localStorage.setItem('token', userData.token);
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);
            monitorSession(userData.token); // Start monitor on login
            return userData;
        } catch (error) {
            throw error.response?.data?.message || 'Login failed';
        }
    };

    const logout = () => {
        console.log('Logging out user...');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        window.location.href = '/';
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
