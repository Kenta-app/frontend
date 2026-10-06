import { useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';

function Detail({ label, value, icon }) {
    return <div className="flex items-start gap-3 rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-surface)] p-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary dark:bg-primary-700/20">{icon}</span><div className="min-w-0"><p className="text-xs font-semibold text-[color:var(--color-ink-mute)]">{label}</p><p className="mt-1 break-words text-sm font-bold text-[color:var(--color-ink)]">{value || '—'}</p></div></div>;
}

export default function ProfilePage() {
    const router = useRouter();
    const { user, loading } = useAuth();
    const { t, locale } = useI18n();
    useEffect(() => { if (!loading && !user) router.replace('/login'); }, [loading, user, router]);
    if (!user) return null;
    const genderLabels = {
        female: t('editProfile.genderFemale'),
        male: t('editProfile.genderMale'),
        other: t('editProfile.genderOther'),
        prefer_not_to_say: t('editProfile.genderPreferNotToSay'),
    };
    const gender = genderLabels[user.gender] || user.gender;
    const birthDate = user.birthDate ? new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(new Date(user.birthDate)) : '—';

    return <Layout maxWidth="max-w-4xl">
        <Head><title>{user.firstName} {user.lastName} — Kenta</title></Head>
        <section className="k-card relative overflow-hidden p-6 md:p-8">
            <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary to-primary-300"/>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <Avatar initials={user.initials || 'JP'} size="xl" className="shadow-[0_10px_24px_rgba(107,91,219,.22)]"/>
                <div className="min-w-0 flex-1"><p className="mb-1 text-xs font-bold uppercase tracking-[.14em] text-primary">{t('profile.account')}</p><h1 className="truncate text-3xl font-black tracking-[-.03em]">{user.firstName} {user.lastName}</h1><p className="mt-1 truncate text-sm text-[color:var(--color-ink-soft)]">@{user.username}</p></div>
                <Button variant="secondary" size="md" onClick={() => router.push('/profile/edit')}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="m14 6 4 4M4 20l3.5-.7L19 7.8a2.1 2.1 0 0 0-3-3L4.7 16.3 4 20Z"/></svg>{t('profile.editProfile')}</Button>
            </div>
        </section>

        <section className="mt-8">
            <div className="mb-5"><p className="mb-1 text-xs font-bold uppercase tracking-[.14em] text-primary">{t('profile.information')}</p><h2 className="text-2xl font-extrabold tracking-tight">{t('profile.personalData')}</h2></div>
            <div className="grid gap-3 sm:grid-cols-2">
                <Detail label={t('editProfile.email')} value={user.email} icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>}/>
                <Detail label={t('editProfile.username')} value={user.username} icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><circle cx="12" cy="8" r="3"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>}/>
                <Detail label={t('editProfile.birthDate')} value={birthDate} icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M8 2v3m8-3v3M4 9h16M5 4h14a1 1 0 0 1 1 1v15H4V5a1 1 0 0 1 1-1Z"/></svg>}/>
                <Detail label={t('editProfile.gender')} value={gender} icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><circle cx="12" cy="9" r="5"/><path d="M12 14v7m-3-3h6"/></svg>}/>
            </div>
        </section>
    </Layout>;
}
