import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useI18n } from '../context/I18nContext';
import { apiResetPassword } from '../services/api';
import { isStrongPassword } from '../lib/accountValidation';

export default function ResetPasswordPage() {
    const { t } = useI18n();
    const router = useRouter();
    const [token, setToken] = useState('');
    const [passwords, setPasswords] = useState({ next: '', confirm: '' });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!router.isReady || typeof router.query.token !== 'string') return;
        setToken(router.query.token);
        router.replace('/reset-password', undefined, { shallow: true });
    }, [router]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(null);
        if (!token) {
            setError(t('auth.passwordRecovery.invalidLink'));
            return;
        }
        if (passwords.next !== passwords.confirm) {
            setError(t('auth.register.passwordMismatch'));
            return;
        }
        if (!isStrongPassword(passwords.next)) {
            setError(t('auth.register.passwordInvalid'));
            return;
        }
        setLoading(true);
        try {
            await apiResetPassword({ token, newPassword: passwords.next });
            setToken('');
            setPasswords({ next: '', confirm: '' });
            setSuccess(true);
        } catch (err) {
            setError(err?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout navVariant="login" maxWidth="max-w-6xl">
            <Head>
                <title>{t('auth.passwordRecovery.resetTitle')} — Kenta</title>
                <meta name="referrer" content="no-referrer" />
            </Head>
            <div className="flex items-center justify-center py-10">
                <div className="k-card w-full max-w-md p-8 md:p-10">
                    <h1 className="mb-2 text-center text-3xl font-extrabold">{t('auth.passwordRecovery.resetTitle')}</h1>
                    <p className="mb-6 text-center text-[color:var(--color-ink-soft)]">{t('auth.passwordRecovery.resetSubtitle')}</p>
                    {success ? (
                        <div role="status" className="flex flex-col gap-5">
                            <p className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                                {t('auth.passwordRecovery.resetSuccess')}
                            </p>
                            <Link href="/login" className="text-center text-sm font-semibold text-primary hover:underline">
                                {t('auth.passwordRecovery.backToLogin')}
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <Input
                                label={t('auth.passwordRecovery.newPassword')}
                                type="password"
                                name="newPassword"
                                autoComplete="new-password"
                                minLength={8}
                                maxLength={128}
                                hint={t('auth.register.passwordHint')}
                                value={passwords.next}
                                onChange={(event) => setPasswords((value) => ({ ...value, next: event.target.value }))}
                                required
                            />
                            <Input
                                label={t('auth.passwordRecovery.confirmPassword')}
                                type="password"
                                name="confirmPassword"
                                autoComplete="new-password"
                                minLength={8}
                                maxLength={128}
                                value={passwords.confirm}
                                onChange={(event) => setPasswords((value) => ({ ...value, confirm: event.target.value }))}
                                required
                            />
                            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                            <Button type="submit" size="lg" disabled={loading}>
                                {loading ? t('common.loading') : t('auth.passwordRecovery.resetSubmit')}
                            </Button>
                            <Link href="/login" className="text-center text-sm font-semibold text-primary hover:underline">
                                {t('auth.passwordRecovery.backToLogin')}
                            </Link>
                        </form>
                    )}
                </div>
            </div>
        </Layout>
    );
}
