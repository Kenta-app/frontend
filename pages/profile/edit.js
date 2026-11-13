import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { isValidUsername } from '../../lib/accountValidation';

export default function EditProfilePage() {
    const router = useRouter();
    const { user, updateProfile, verifyEmailChange, cancelEmailChange, loading: authLoading } = useAuth();
    const { t } = useI18n();
    const [form, setForm] = useState(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [currentPassword, setCurrentPassword] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [pendingEmail, setPendingEmail] = useState(null);

    useEffect(() => {
        if (!authLoading && !user) router.replace('/login');
    }, [authLoading, user, router]);

    useEffect(() => {
        if (user && !form) {
            setForm({
                email: user.email || '',
                username: user.username || '',
                birthDate: user.birthDate || '',
                gender: user.gender || '',
            });
            setPendingEmail(user.pendingEmail || null);
        }
    }, [user, form]);

    if (!user || !form) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isValidUsername(form.username)) {
            setError(t('auth.register.usernameInvalid'));
            return;
        }
        setSaving(true);
        setError(null);
        try {
            const result = await updateProfile({ ...form, currentPassword });
            if (result.emailChangeRequired) {
                setPendingEmail(result.pendingEmail);
                setCurrentPassword('');
                setForm((value) => ({ ...value, email: result.user.email }));
                return;
            }
            router.push('/profile');
        } catch (err) {
            setError(err?.message || t('editProfile.saveError'));
        } finally {
            setSaving(false);
        }
    };

    const handleVerifyEmailChange = async () => {
        setSaving(true);
        setError(null);
        try {
            const result = await verifyEmailChange({ code: verificationCode });
            await router.replace(`/login?emailChanged=1&email=${encodeURIComponent(result.email)}`);
        } catch (err) {
            setError(err?.message || t('editProfile.emailChangeVerifyError'));
        } finally {
            setSaving(false);
        }
    };

    const handleCancelEmailChange = async () => {
        setSaving(true);
        setError(null);
        try {
            await cancelEmailChange();
            setPendingEmail(null);
            setVerificationCode('');
        } catch (err) {
            setError(err?.message || t('editProfile.emailChangeCancelError'));
        } finally {
            setSaving(false);
        }
    };

    const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    return (
        <Layout showBack maxWidth="max-w-4xl">
            <Head>
                <title>{t('editProfile.title')} — Kenta</title>
            </Head>
            <div className="mb-6">
                <p className="mb-2 text-xs font-bold uppercase tracking-[.14em] text-primary">{t('profile.account')}</p>
                <h1 className="text-3xl font-black tracking-[-.03em]">{t('editProfile.title')}</h1>
            </div>

            <form onSubmit={handleSubmit} className="k-card overflow-hidden">
                <div className="grid md:grid-cols-[15rem_1fr]">
                    <aside className="border-b border-[color:var(--color-border)] bg-[color:var(--color-surface-soft)]/55 p-6 md:border-b-0 md:border-r md:p-7">
                        <Avatar initials={user.initials || 'JP'} size="xl" className="shadow-[0_10px_24px_rgba(107,91,219,.22)]" />
                        <h2 className="mt-5 text-lg font-extrabold">{user.firstName} {user.lastName}</h2>
                        <p className="mt-1 break-all text-xs leading-relaxed text-[color:var(--color-ink-mute)]">{user.email}</p>
                        <div className="mt-6 rounded-xl border border-primary/15 bg-primary-50/70 p-3.5 text-xs leading-relaxed text-primary-800 dark:bg-primary-700/15 dark:text-primary-200">
                            {t('editProfile.profileHint')}
                        </div>
                    </aside>

                    <div className="flex flex-col gap-7 p-6 md:p-8">
                {error && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
                        {error}
                    </div>
                )}
                <section>
                    <div className="mb-4 flex items-center gap-3">
                        <span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-50 text-primary dark:bg-primary-700/20"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><circle cx="12" cy="8" r="3"/><path d="M5 21a7 7 0 0 1 14 0" strokeLinecap="round"/></svg></span>
                        <div><h2 className="font-extrabold">{t('editProfile.identity')}</h2><p className="text-xs text-[color:var(--color-ink-mute)]">{t('editProfile.identityHint')}</p></div>
                    </div>
                <Input
                    label={t('editProfile.username')}
                    name="username"
                    autoComplete="username"
                    value={form.username}
                    onChange={update('username')}
                    hint={t('editProfile.usernameHint')}
                    minLength={3}
                    maxLength={20}
                    required
                />
                {form.email.trim().toLowerCase() !== user.email.toLowerCase() && (
                    <Input
                        className="mt-4"
                        label={t('editProfile.currentPasswordForEmail')}
                        type="password"
                        name="currentPasswordForEmail"
                        autoComplete="current-password"
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        hint={t('editProfile.currentPasswordForEmailHint')}
                        required
                    />
                )}
                {pendingEmail && (
                    <div className="mt-5 rounded-xl border border-primary/20 bg-primary-50/50 p-4 dark:bg-primary-700/10">
                        <p className="text-sm font-bold">{t('editProfile.emailChangePending')}</p>
                        <p className="mt-1 text-xs text-[color:var(--color-ink-soft)]">{t('editProfile.emailChangeSentTo')} {pendingEmail}</p>
                        <Input
                            className="mt-4"
                            label={t('editProfile.emailChangeCode')}
                            name="emailChangeCode"
                            inputMode="numeric"
                            pattern="[0-9]{6}"
                            minLength={6}
                            maxLength={6}
                            value={verificationCode}
                            onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
                            onKeyDown={(event) => {
                                if (event.key === 'Enter') {
                                    event.preventDefault();
                                    if (!saving && verificationCode.length === 6) handleVerifyEmailChange();
                                }
                            }}
                            required
                        />
                        <div className="mt-4 flex flex-wrap gap-3">
                            <Button type="button" size="sm" disabled={saving || verificationCode.length !== 6} onClick={handleVerifyEmailChange}>{saving ? t('common.loading') : t('editProfile.verifyNewEmail')}</Button>
                            <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={handleCancelEmailChange}>{t('editProfile.cancelEmailChange')}</Button>
                        </div>
                    </div>
                )}
                </section>

                <section className="border-t border-[color:var(--color-border)] pt-6">
                <div className="mb-4 flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-50 text-primary dark:bg-primary-700/20"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6" strokeLinecap="round" strokeLinejoin="round"/></svg></span><div><h2 className="font-extrabold">{t('editProfile.contact')}</h2><p className="text-xs text-[color:var(--color-ink-mute)]">{t('editProfile.contactHint')}</p></div></div>
                <Input
                    label={t('editProfile.email')}
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={update('email')}
                    hint={t('editProfile.emailHint')}
                    required
                />
                </section>

                <section className="border-t border-[color:var(--color-border)] pt-6">
                <div className="mb-4 flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-xl bg-primary-50 text-primary dark:bg-primary-700/20"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M8 2v3m8-3v3M4 9h16M5 4h14a1 1 0 0 1 1 1v15H4V5a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round"/></svg></span><div><h2 className="font-extrabold">{t('editProfile.personalDetails')}</h2><p className="text-xs text-[color:var(--color-ink-mute)]">{t('editProfile.personalDetailsHint')}</p></div></div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input
                        label={t('editProfile.birthDate')}
                        type="date"
                        name="birthDate"
                        value={form.birthDate}
                        onChange={update('birthDate')}
                    />
                    <Select
                        label={t('editProfile.gender')}
                        name="gender"
                        value={form.gender}
                        onChange={update('gender')}
                        placeholder={t('editProfile.genderPlaceholder')}
                        options={[
                            { value: 'female', label: t('editProfile.genderFemale') },
                            { value: 'male', label: t('editProfile.genderMale') },
                            { value: 'other', label: t('editProfile.genderOther') },
                            { value: 'prefer_not_to_say', label: t('editProfile.genderPreferNotToSay') },
                        ]}
                    />
                </div>
                </section>

                <div className="flex flex-col-reverse gap-3 border-t border-[color:var(--color-border)] pt-6 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline"
                        size="md"
                        onClick={() => router.push('/profile')}
                    >
                        {t('common.cancel')}
                    </Button>
                    <Button type="submit" size="md" className="sm:min-w-[11rem]" disabled={saving}>
                        {!saving && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true"><path d="M5 3h12l2 2v16H5V3Zm3 0v6h8V3M8 21v-7h8v7" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                        {saving ? t('common.loading') : t('common.save')}
                    </Button>
                </div>
                    </div>
                </div>
            </form>
        </Layout>
    );
}
