import Link from 'next/link';
import { useRouter } from 'next/router';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';

export default function Navbar({ showBack = false, variant = 'default' }) {
    const router = useRouter();
    const { user, logout, isAdmin } = useAuth();
    const { t } = useI18n();

    return (
        <header className="sticky top-0 z-30 backdrop-blur bg-[color:var(--color-bg)]/80 border-b border-[color:var(--color-border)]">
            <div className="max-w-6xl mx-auto px-4 md:px-6 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    {showBack && (
                        <button
                            type="button"
                            onClick={() => router.back()}
                            aria-label="Back"
                            className="text-[color:var(--color-ink)] hover:text-primary transition text-lg"
                        >
                            ←
                        </button>
                    )}
                    <Link href={user ? '/home' : '/'} className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-primary" />
                        <span className="font-bold text-[color:var(--color-ink)]">
                            {t('brand')}
                        </span>
                    </Link>
                </div>

                <div className="flex items-center gap-2">
                    {user ? (
                        <>
                            {isAdmin && (
                                <Link href="/admin/analytics">
                                    <Button variant="outline" size="sm">
                                        {t('admin.analytics.nav')}
                                    </Button>
                                </Link>
                            )}
                            <Link href="/profile" aria-label="Profile">
                                <Avatar initials={user.initials || 'JP'} size="sm" />
                            </Link>
                            <Button variant="outline" size="sm" onClick={() => { logout(); router.push('/'); }}>
                                {t('common.logout')}
                            </Button>
                        </>
                    ) : variant === 'register' ? (
                        <Button variant="outline" size="sm" onClick={() => router.push('/login')}>
                            {t('common.alreadyHaveAccount')}
                        </Button>
                    ) : variant === 'login' ? (
                        <Button variant="outline" size="sm" onClick={() => router.push('/register')}>
                            {t('common.noAccount')}
                        </Button>
                    ) : (
                        <>
                            <Button variant="outline" size="sm" onClick={() => router.push('/login')}>
                                {t('common.login')}
                            </Button>
                            <Button size="sm" onClick={() => router.push('/register')}>
                                {t('common.register')}
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
