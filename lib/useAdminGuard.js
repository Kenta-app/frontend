import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export function useAdminGuard() {
    const router = useRouter();
    const { user, loading, isAdmin } = useAuth();

    useEffect(() => {
        if (loading) return;
        if (!user) {
            router.replace('/login');
            return;
        }
        if (!isAdmin) router.replace('/home');
    }, [loading, user, isAdmin, router]);

    return { user, loading, ready: !loading && user && isAdmin };
}
