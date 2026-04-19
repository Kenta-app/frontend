import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiLogin, apiRegister, apiUpdateProfile } from '../services/api';

const STORAGE_KEY = 'kenta:user';

const AuthContext = createContext({
    user: null,
    loading: true,
    login: async () => {},
    register: async () => {},
    logout: () => {},
    updateProfile: async () => {},
});

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) setUser(JSON.parse(raw));
        } catch {
            /* noop */
        } finally {
            setLoading(false);
        }
    }, []);

    const persist = useCallback((nextUser) => {
        setUser(nextUser);
        try {
            if (nextUser) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
            else window.localStorage.removeItem(STORAGE_KEY);
        } catch {
            /* noop */
        }
    }, []);

    const login = useCallback(
        async (credentials) => {
            const u = await apiLogin(credentials);
            persist(u);
            return u;
        },
        [persist]
    );

    const register = useCallback(
        async (data) => {
            const u = await apiRegister(data);
            persist(u);
            return u;
        },
        [persist]
    );

    const logout = useCallback(() => persist(null), [persist]);

    const updateProfile = useCallback(
        async (data) => {
            const u = await apiUpdateProfile(data);
            persist({ ...(user || {}), ...u });
            return u;
        },
        [persist, user]
    );

    const value = useMemo(
        () => ({ user, loading, login, register, logout, updateProfile }),
        [user, loading, login, register, logout, updateProfile]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}
