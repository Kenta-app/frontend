import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '../context/AuthContext';

export function useModeratorGuard() {
    const router = useRouter();
    const { user, loading, isModerator } = useAuth();

    useEffect(() => {
        if (loading) return;
        if (!user) {
            router.replace('/login');
            return;
        }
        if (!isModerator) router.replace('/home');
    }, [loading, user, isModerator, router]);

    return { user, loading, ready: !loading && user && isModerator };
}
