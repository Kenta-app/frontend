import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useI18n } from '../context/I18nContext';
import { apiForgotPassword } from '../services/api';

export default function ForgotPasswordPage() {
    const { t } = useI18n();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(null);
        setLoading(true);
        try {
            await apiForgotPassword({ email });
            setSubmitted(true);
        } catch (err) {
            setError(err?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout navVariant="login" maxWidth="max-w-6xl">
            <Head><title>{t('auth.passwordRecovery.requestTitle')} — Kenta</title></Head>
            <div className="flex items-center justify-center py-10">
                <div className="k-card w-full max-w-md p-8 md:p-10">
                    <h1 className="mb-2 text-center text-3xl font-extrabold">{t('auth.passwordRecovery.requestTitle')}</h1>
                    <p className="mb-6 text-center text-[color:var(--color-ink-soft)]">{t('auth.passwordRecovery.requestSubtitle')}</p>
                    {submitted ? (
                        <div role="status" className="flex flex-col gap-5">
                            <p className="rounded-xl border border-primary/20 bg-primary-50 p-4 text-sm leading-relaxed text-primary-800 dark:bg-primary-700/15 dark:text-primary-200">
                                {t('auth.passwordRecovery.requestSuccess')}
                            </p>
                            <Link href="/login" className="text-center text-sm font-semibold text-primary hover:underline">
                                {t('auth.passwordRecovery.backToLogin')}
                            </Link>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            <Input
                                label={t('auth.login.email')}
                                type="email"
                                name="email"
                                autoComplete="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                required
                            />
                            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                            <Button type="submit" size="lg" disabled={loading}>
                                {loading ? t('common.loading') : t('auth.passwordRecovery.requestSubmit')}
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
