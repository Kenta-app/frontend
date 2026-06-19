import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiLogin, apiRegister, apiUpdateProfile } from '../services/api';
import { setAuthUserId } from '../lib/apiClient';
import { isAdminRole, isModeratorRole } from '../lib/mappers/user';

const STORAGE_KEY = 'kenta:user';

const AuthContext = createContext({
    user: null,
    loading: true,
    login: async () => {},
    register: async () => {},
    logout: () => {},
    updateProfile: async () => {},
    isModerator: false,
    isAdmin: false,
    getUserId: () => null,
});

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                setUser(parsed);
                setAuthUserId(parsed.userId ?? parsed.id);
            }
        } catch {
            /* noop */
        } finally {
            setLoading(false);
        }
    }, []);

    const persist = useCallback((nextUser) => {
        setUser(nextUser);
        const uid = nextUser?.userId ?? nextUser?.id ?? null;
        setAuthUserId(uid);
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
            const u = await apiRegister({
                username: data.username || data.email?.split('@')[0] || 'user',
                email: data.email,
                password: data.password,
            });
            const merged = {
                ...u,
                firstName: data.firstName || u.firstName,
                lastName: data.lastName || u.lastName,
                initials:
                    data.firstName && data.lastName
                        ? `${data.firstName[0]}${data.lastName[0]}`.toUpperCase()
                        : u.initials,
            };
            persist(merged);
            return merged;
        },
        [persist]
    );

    const logout = useCallback(() => persist(null), [persist]);

    const updateProfile = useCallback(
        async (data) => {
            const u = await apiUpdateProfile(data);
            const merged = {
                ...(user || {}),
                ...u,
                initials:
                    u.firstName && u.lastName
                        ? `${u.firstName[0]}${u.lastName[0]}`.toUpperCase()
                        : user?.initials,
            };
            persist(merged);
            return merged;
        },
        [persist, user]
    );

    const getUserId = useCallback(() => user?.userId ?? user?.id ?? null, [user]);

    const isModerator = isModeratorRole(user?.role);
    const isAdmin = isAdminRole(user?.role);

    const value = useMemo(
        () => ({
            user,
            loading,
            login,
            register,
            logout,
            updateProfile,
            isModerator,
            isAdmin,
            getUserId,
        }),
        [user, loading, login, register, logout, updateProfile, isModerator, isAdmin, getUserId]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}
