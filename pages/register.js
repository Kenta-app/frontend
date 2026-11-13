import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { PRIVACY_POLICY_VERSION, TERMS_VERSION } from '../lib/legal';
import { isStrongPassword, isValidUsername } from '../lib/accountValidation';

const MAX_BIRTH_DATE = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

export default function RegisterPage() {
    const { t } = useI18n();
    const { register } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({
        username: '',
        email: '',
        password: '',
        confirm: '',
        birthDate: '',
        gender: '',
        acceptedTerms: false,
        studyReminderOptIn: false,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        if (!isValidUsername(form.username)) {
            setError(t('auth.register.usernameInvalid'));
            return;
        }
        if (!isStrongPassword(form.password)) {
            setError(t('auth.register.passwordInvalid'));
            return;
        }
        if (form.password !== form.confirm) {
            setError(t('auth.register.passwordMismatch'));
            return;
        }
        const today = new Date().toISOString().slice(0, 10);
        if (!form.birthDate || form.birthDate >= today) {
            setError(t('auth.register.birthDateError'));
            return;
        }
        if (!form.acceptedTerms) return;
        setLoading(true);
        try {
            const result = await register({
                username: form.username,
                email: form.email,
                password: form.password,
                birthDate: form.birthDate,
                gender: form.gender,
                acceptedTerms: form.acceptedTerms,
                termsVersion: TERMS_VERSION,
                privacyPolicyVersion: PRIVACY_POLICY_VERSION,
                studyReminderOptIn: form.studyReminderOptIn,
            });
            router.push(`/verify-email?email=${encodeURIComponent(result.email)}`);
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
                        <Input
                            label={t('editProfile.username')}
                            name="username"
                            placeholder={t('editProfile.usernameHint')}
                            value={form.username}
                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                            minLength={3}
                            maxLength={20}
                            required
                        />
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <Input
                                label={t('auth.register.birthDate')}
                                type="date"
                                name="birthDate"
                                max={MAX_BIRTH_DATE}
                                value={form.birthDate}
                                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                                required
                            />
                            <Select
                                label={t('auth.register.gender')}
                                name="gender"
                                value={form.gender}
                                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                                placeholder={t('auth.register.genderPlaceholder')}
                                options={[
                                    { value: 'female', label: t('editProfile.genderFemale') },
                                    { value: 'male', label: t('editProfile.genderMale') },
                                    { value: 'other', label: t('editProfile.genderOther') },
                                    { value: 'prefer_not_to_say', label: t('editProfile.genderPreferNotToSay') },
                                ]}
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
                            label={t('auth.register.password')}
                            type="password"
                            name="password"
                            placeholder="••••••••"
                            hint={t('auth.register.passwordHint')}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            minLength={8}
                            maxLength={128}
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
                                <Link href="/terms" className="text-primary font-semibold hover:underline">
                                    {t('auth.register.termsLink')}
                                </Link>{' '}
                                {t('auth.register.and')}{' '}
                                <Link href="/privacy" className="text-primary font-semibold hover:underline">
                                    {t('auth.register.privacyLink')}
                                </Link>
                            </span>
                        </label>

                        <label className="flex items-start gap-2 text-sm text-[color:var(--color-ink-soft)]">
                            <input
                                type="checkbox"
                                checked={form.studyReminderOptIn}
                                onChange={(e) => setForm({ ...form, studyReminderOptIn: e.target.checked })}
                                className="accent-primary mt-1"
                            />
                            <span>{t('auth.register.studyReminderOptIn')}</span>
                        </label>

                        {error && <p className="text-danger text-sm">{error}</p>}

                        <Button
                            type="submit"
                            size="lg"
                            disabled={loading || !form.acceptedTerms || !form.gender}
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
