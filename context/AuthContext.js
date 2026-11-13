import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiCancelEmailChange, apiDeleteAccount, apiGetCurrentUser, apiLogin, apiLogout, apiRegister, apiUpdateProfile, apiVerifyEmail, apiVerifyEmailChange } from '../services/api';
import { setAuthUserId } from '../lib/apiClient';
import { isAdminRole, isModeratorRole } from '../lib/mappers/user';

const STORAGE_KEY = 'kenta:user';

const AuthContext = createContext({
    user: null,
    loading: true,
    login: async () => {},
    register: async () => {},
    verifyEmail: async () => {},
    logout: () => {},
    updateProfile: async () => {},
    verifyEmailChange: async () => {},
    cancelEmailChange: async () => {},
    deleteAccount: async () => {},
    isModerator: false,
    isAdmin: false,
    getUserId: () => null,
});

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        let active = true;
        window.localStorage.removeItem(STORAGE_KEY);
        window.sessionStorage.removeItem(STORAGE_KEY);
        apiGetCurrentUser()
            .then((currentUser) => {
                if (!active) return;
                setUser(currentUser);
                setAuthUserId(currentUser.userId ?? currentUser.id);
            })
            .catch(() => {
                if (!active) return;
                setUser(null);
                setAuthUserId(null);
            })
            .finally(() => { if (active) setLoading(false); });
        return () => { active = false; };
    }, []);

    const persist = useCallback((nextUser) => {
        setUser(nextUser);
        const uid = nextUser?.userId ?? nextUser?.id ?? null;
        setAuthUserId(uid);
    }, []);

    const login = useCallback(async (credentials, { remember = false } = {}) => {
        const authenticatedUser = await apiLogin({ ...credentials, remember });
        persist(authenticatedUser);
        return authenticatedUser;
    }, [persist]);

    const register = useCallback(async (registration) => apiRegister(registration), []);

    const verifyEmail = useCallback(async ({ email, code }) => {
        const verifiedUser = await apiVerifyEmail({ email, code });
        persist(verifiedUser);
        return verifiedUser;
    }, [persist]);

    const logout = useCallback(async () => {
        const userId = user?.userId ?? user?.id ?? null;
        try { await apiLogout({ userId }); } finally { persist(null); }
    }, [persist, user]);

    const updateProfile = useCallback(async (data) => {
        const result = await apiUpdateProfile(data);
        persist(result.user);
        return result;
    }, [persist]);

    const verifyEmailChange = useCallback(async ({ code }) => {
        const result = await apiVerifyEmailChange({ code });
        persist(null);
        return result;
    }, [persist]);

    const cancelEmailChange = useCallback(async () => {
        await apiCancelEmailChange();
        persist(user ? { ...user, pendingEmail: null } : null);
    }, [persist, user]);

    const deleteAccount = useCallback(async ({ currentPassword }) => {
        const userId = user?.userId ?? user?.id ?? null;
        await apiDeleteAccount({ currentPassword, userId });
        persist(null);
    }, [persist, user]);

    const getUserId = useCallback(() => user?.userId ?? user?.id ?? null, [user]);
    const isModerator = isModeratorRole(user?.role);
    const isAdmin = isAdminRole(user?.role);

    const value = useMemo(
        () => ({
            user,
            loading,
            login,
            register,
            verifyEmail,
            logout,
            updateProfile,
            verifyEmailChange,
            cancelEmailChange,
            deleteAccount,
            isModerator,
            isAdmin,
            getUserId,
        }),
        [user, loading, login, register, verifyEmail, logout, updateProfile, verifyEmailChange, cancelEmailChange, deleteAccount, isModerator, isAdmin, getUserId]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}
