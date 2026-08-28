import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { apiResendVerification } from '../services/api';
import { getPostAuthPath } from '../lib/mappers/user';
import { useI18n } from '../context/I18nContext';

export default function VerifyEmailPage() {
    const { t } = useI18n();
    const { verifyEmail } = useAuth();
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [error, setError] = useState(null);
    const [message, setMessage] = useState(null);

    useEffect(() => {
        if (typeof router.query.email === 'string') setEmail(router.query.email);
    }, [router.query.email]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError(null);
        setMessage(null);
        setLoading(true);
        try {
            const user = await verifyEmail({ email, code });
            router.push(getPostAuthPath(user));
        } catch (err) {
            setError(err?.message || 'Error');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setError(null);
        setMessage(null);
        setResending(true);
        try {
            await apiResendVerification({ email });
            setMessage(t('auth.verification.resent'));
        } catch (err) {
            setError(err?.message || 'Error');
        } finally {
            setResending(false);
        }
    };

    return (
        <Layout navVariant="login" maxWidth="max-w-6xl">
            <Head><title>{t('auth.verification.title')} — Kenta</title></Head>
            <div className="flex justify-center items-center py-10">
                <div className="k-card p-8 md:p-10 w-full max-w-md">
                    <h1 className="text-3xl font-extrabold text-center mb-2">{t('auth.verification.title')}</h1>
                    <p className="text-center text-[color:var(--color-ink-soft)] mb-6">{t('auth.verification.subtitle')}</p>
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
                        <Input
                            label={t('auth.verification.code')}
                            type="text"
                            name="code"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            placeholder="123456"
                            value={code}
                            onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                            required
                        />
                        {error && <p className="text-danger text-sm">{error}</p>}
                        {message && <p className="text-primary text-sm">{message}</p>}
                        <Button type="submit" size="lg" disabled={loading} className="mt-2">
                            {loading ? t('common.loading') : t('auth.verification.submit')}
                        </Button>
                        <Button type="button" variant="outline" disabled={resending || !email} onClick={handleResend}>
                            {resending ? t('common.loading') : t('auth.verification.resend')}
                        </Button>
                        <p className="text-center text-sm text-[color:var(--color-ink-soft)]">
                            <Link href="/login" className="hover:underline">{t('auth.verification.backToLogin')}</Link>
                        </p>
                    </form>
                </div>
            </div>
        </Layout>
    );
}
