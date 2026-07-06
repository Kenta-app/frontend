import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAdminGuard } from '../../lib/useAdminGuard';

export default function AdminIndexPage() {
    const router = useRouter();
    const { ready } = useAdminGuard();

    useEffect(() => {
        if (!ready) return;
        router.replace('/admin/analytics');
    }, [ready, router]);

    return null;
}
