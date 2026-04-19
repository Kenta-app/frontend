import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';

export default function EditProfilePage() {
    const router = useRouter();
    const { user, updateProfile, loading: authLoading } = useAuth();
    const { t } = useI18n();
    const [form, setForm] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!authLoading && !user) router.replace('/login');
    }, [authLoading, user, router]);

    useEffect(() => {
        if (user && !form) {
            setForm({
                firstName: user.firstName || '',
                lastName: user.lastName || '',
                email: user.email || '',
                username: user.username || '',
                birthDate: user.birthDate || '',
                gender: user.gender || '',
            });
        }
    }, [user, form]);

    if (!user || !form) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateProfile(form);
            router.push('/profile');
        } finally {
            setSaving(false);
        }
    };

    const update = (k) => (e) => setForm({ ...form, [k]: e.target.value });

    return (
        <Layout showBack maxWidth="max-w-3xl">
            <Head>
                <title>{t('editProfile.title')} — Kenta</title>
            </Head>
            <h1 className="text-3xl font-extrabold mb-1">{t('editProfile.title')}</h1>
            <p className="text-[color:var(--color-ink-soft)] mb-6">
                {t('editProfile.subtitle')}
            </p>

            <form onSubmit={handleSubmit} className="k-card p-6 md:p-8 flex flex-col gap-5">
                <h2 className="k-label">{t('editProfile.personalInfo')}</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label={t('editProfile.firstName')}
                        value={form.firstName}
                        onChange={update('firstName')}
                    />
                    <Input
                        label={t('editProfile.lastName')}
                        value={form.lastName}
                        onChange={update('lastName')}
                    />
                </div>

                <Input
                    label={t('editProfile.email')}
                    type="email"
                    value={form.email}
                    onChange={update('email')}
                    hint={t('editProfile.emailHint')}
                />

                <Input
                    label={t('editProfile.username')}
                    value={form.username}
                    onChange={update('username')}
                    hint={t('editProfile.usernameHint')}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                        label={t('editProfile.birthDate')}
                        type="date"
                        value={form.birthDate}
                        onChange={update('birthDate')}
                    />
                    <Input
                        label={t('editProfile.gender')}
                        value={form.gender}
                        onChange={update('gender')}
                    />
                </div>

                <div className="flex gap-3 mt-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        className="flex-1"
                        onClick={() => router.back()}
                    >
                        {t('common.cancel')}
                    </Button>
                    <Button type="submit" size="lg" className="flex-1" disabled={saving}>
                        {saving ? t('common.loading') : t('common.save')}
                    </Button>
                </div>
            </form>
        </Layout>
    );
}
