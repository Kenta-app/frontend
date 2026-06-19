import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';

export default function RegisterPage() {
    const { t } = useI18n();
    const { register } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        confirm: '',
        acceptedTerms: false,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (form.password !== form.confirm) {
            setError('Passwords do not match');
            return;
        }
        if (!form.acceptedTerms) return;
        setLoading(true);
        try {
            await register(form);
            router.push('/home');
        } catch (err) {
            setError(err?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout navVariant="register" maxWidth="max-w-6xl">
            <Head>
                <title>{t('auth.register.title')} — Kenta</title>
            </Head>
            <div className="flex justify-center items-center py-8">
                <div className="k-card p-8 md:p-10 w-full max-w-xl">
                    <h1 className="text-3xl font-extrabold text-center mb-1">
                        {t('auth.register.title')}
                    </h1>
                    <p className="text-center text-[color:var(--color-ink-soft)] mb-6">
                        {t('auth.register.subtitle')}
                    </p>
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                                label={t('auth.register.firstName')}
                                name="firstName"
                                placeholder={t('auth.register.firstNamePlaceholder')}
                                value={form.firstName}
                                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                                required
                            />
                            <Input
                                label={t('auth.register.lastName')}
                                name="lastName"
                                placeholder={t('auth.register.lastNamePlaceholder')}
                                value={form.lastName}
                                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                                required
                            />
                        </div>
                        <Input
                            label={t('auth.register.email')}
                            type="email"
                            name="email"
                            placeholder="tu@email.com"
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            required
                        />
                        <Input
                            label={t('editProfile.username')}
                            name="username"
                            placeholder={t('editProfile.usernameHint')}
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            required
                        />
                        <Input
                            label={t('auth.register.password')}
                            type="password"
                            name="password"
                            placeholder="••••••••"
                            hint={t('auth.register.passwordHint')}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            required
                        />
                        <Input
                            label={t('auth.register.confirm')}
                            type="password"
                            name="confirm"
                            placeholder="••••••••"
                            value={form.confirm}
                            onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                            required
                        />

                        <label className="flex items-start gap-2 text-sm text-[color:var(--color-ink-soft)]">
                            <input
                                type="checkbox"
                                checked={form.acceptedTerms}
                                onChange={(e) => setForm({ ...form, acceptedTerms: e.target.checked })}
                                className="accent-primary mt-1"
                            />
                            <span>
                                {t('auth.register.terms')}{' '}
                                <a href="#" className="text-primary font-semibold hover:underline">
                                    {t('auth.register.termsLink')}
                                </a>{' '}
                                {t('auth.register.and')}{' '}
                                <a href="#" className="text-primary font-semibold hover:underline">
                                    {t('auth.register.privacyLink')}
                                </a>
                            </span>
                        </label>

                        {error && <p className="text-danger text-sm">{error}</p>}

                        <Button
                            type="submit"
                            size="lg"
                            disabled={loading || !form.acceptedTerms}
                            className="mt-2"
                        >
                            {loading ? t('common.loading') : t('auth.register.submit')}
                        </Button>

                        <p className="text-center text-sm text-[color:var(--color-ink-soft)] mt-2">
                            <Link href="/login" className="hover:underline">
                                {t('auth.register.loginHere')}
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
