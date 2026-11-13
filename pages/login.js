import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { getPostAuthPath } from '../lib/mappers/user';
import { useI18n } from '../context/I18nContext';

export default function LoginPage() {
    const { t } = useI18n();
    const { login } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({ email: '', password: '', remember: false });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const emailChanged = router.query.emailChanged === '1';

    useEffect(() => {
        if (!router.isReady || typeof router.query.email !== 'string') return;
        setForm((value) => ({ ...value, email: router.query.email }));
    }, [router.isReady, router.query.email]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const user = await login({ email: form.email, password: form.password }, { remember: form.remember });
            router.push(getPostAuthPath(user));
        } catch (err) {
            if (err?.code === 'EMAIL_NOT_VERIFIED') {
                router.push(`/verify-email?email=${encodeURIComponent(err.email || form.email)}`);
                return;
            }
            setError(err?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout navVariant="login" maxWidth="max-w-6xl">
            <Head>
                <title>{t('auth.login.welcome')} — Kenta</title>
            </Head>
            <div className="flex justify-center items-center py-10">
                <div className="k-card p-8 md:p-10 w-full max-w-md">
                    <h1 className="text-3xl font-extrabold text-center mb-1">
                        {t('auth.login.welcome')}
                    </h1>
                    <p className="text-center text-[color:var(--color-ink-soft)] mb-6">
                        {t('auth.login.subtitle')}
                    </p>
                    {emailChanged && (
                        <p role="status" className="mb-4 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
                            {t('auth.login.emailChanged')}
                        </p>
                    )}
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <Input
                            label={t('auth.login.email')}
                            type="email"
                            name="email"
                            autoComplete="email"
                            placeholder={t('auth.login.emailPlaceholder')}
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                        <Input
                            label={t('auth.login.password')}
                            type="password"
                            name="password"
                            placeholder="••••••••"
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required
                        />
                        <div className="flex items-center justify-between text-sm">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.remember}
                                    onChange={(e) => setForm({ ...form, remember: e.target.checked })}
                                    className="accent-primary"
                                />
                                <span>{t('auth.login.remember')}</span>
                            </label>
                            <Link href="/forgot-password" className="font-semibold text-primary hover:underline">
                                {t('auth.login.forgot')}
                            </Link>
                        </div>
                        {error && <p className="text-danger text-sm">{error}</p>}
                        <Button type="submit" size="lg" disabled={loading} className="mt-2">
                            {loading ? t('common.loading') : t('auth.login.submit')}
                        </Button>
                        <p className="text-center text-sm text-[color:var(--color-ink-soft)] mt-2">
                            <Link href="/register" className="hover:underline">
                                {t('auth.login.registerHere')}
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
