import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import clsx from 'clsx';
import Layout from '../../components/layout/Layout';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import ConfidenceBar, { confidenceTone } from '../../components/ui/ConfidenceBar';
import { getSavedNews, deleteSavedNews } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { formatRelativeTime } from '../../lib/time';

const ICONS = { check: '✓', warning: '⚠', chart: '📊', balance: '⚖', x: '✕' };

function badgeForKey(key, t) {
    switch (key) {
        case 'verified':
            return { tone: 'success', label: t('badges.verified') };
        case 'trusted':
            return { tone: 'success', label: `${t('badges.trusted')} 88%` };
        case 'trusted85':
            return { tone: 'success', label: `${t('badges.trusted')} 85%` };
        case 'unreliable':
            return { tone: 'warning', label: t('badges.unreliable') };
        case 'partialVerified':
            return { tone: 'warning', label: `${t('badges.partialVerified')} 61%` };
        case 'fakeNews':
            return { tone: 'danger', label: t('badges.fakeNews') };
        case 'fake':
            return { tone: 'danger', label: `${t('badges.fake')} 87%` };
        default:
            return { tone: 'neutral', label: key };
    }
}

export default function ProfilePage() {
    const router = useRouter();
    const { user, loading: authLoading } = useAuth();
    const i18n = useI18n();
    const { t } = i18n;
    const [saved, setSaved] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) router.replace('/login');
    }, [authLoading, user, router]);

    useEffect(() => {
        let mounted = true;
        getSavedNews().then((data) => {
            if (mounted) {
                setSaved(data);
                setLoading(false);
            }
        });
        return () => {
            mounted = false;
        };
    }, []);

    const handleDelete = async (id) => {
        await deleteSavedNews(id);
        setSaved((prev) => prev.filter((n) => n.id !== id));
    };

    if (!user) return null;

    return (
        <Layout>
            <Head>
                <title>{user.firstName} {user.lastName} — Kenta</title>
            </Head>

            <section className="k-card p-6 md:p-8 flex flex-col md:flex-row md:items-center gap-5 mb-8">
                <Avatar initials={user.initials || 'JP'} size="xl" />
                <div className="flex-1">
                    <h1 className="text-2xl md:text-3xl font-extrabold">
                        {user.firstName} {user.lastName}
                    </h1>
                    <p className="text-[color:var(--color-ink-soft)]">{user.email}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <Button variant="outline" onClick={() => router.push('/profile/edit')}>
                        {t('profile.editProfile')}
                    </Button>
                    <Button onClick={() => router.push('/settings')}>
                        {t('profile.settings')}
                    </Button>
                </div>
            </section>

            <h2 className="text-xl font-bold mb-1">{t('profile.savedNews')}</h2>
            <p className="text-sm text-[color:var(--color-ink-soft)] mb-4">
                {t('profile.savedNewsCount', { count: saved.length || user.savedCount })}
            </p>

            {loading ? (
                <p className="text-[color:var(--color-ink-mute)]">{t('common.loading')}</p>
            ) : (
                <ul className="flex flex-col gap-3">
                    {saved.map((n) => {
                        const tone = confidenceTone(n.confidence);
                        const border = {
                            success: 'border-l-success',
                            warning: 'border-l-warning',
                            danger: 'border-l-danger',
                        }[tone];
                        return (
                            <li
                                key={n.id}
                                className={clsx(
                                    'k-card border-l-4 p-4 flex flex-col md:flex-row md:items-center gap-4',
                                    border
                                )}
                            >
                                <div className="w-14 h-14 rounded-xl bg-[color:var(--color-bg)] flex items-center justify-center text-2xl shrink-0">
                                    {ICONS[n.icon] || '•'}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 text-xs text-[color:var(--color-ink-mute)] mb-1">
                                        <span className="font-semibold tracking-wide">{n.source}</span>
                                        <span>·</span>
                                        <span>{formatRelativeTime(n.time, i18n)}</span>
                                    </div>
                                    <h3 className="font-bold mb-2">{n.title}</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {n.badges.map((b) => {
                                            const bd = badgeForKey(b, t);
                                            return (
                                                <Badge key={b} tone={bd.tone}>
                                                    {bd.label}
                                                </Badge>
                                            );
                                        })}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 md:flex-col md:items-end">
                                    <ConfidenceBar value={n.confidence} label={t('home.confidence')} />
                                    <Button
                                        variant="dangerOutline"
                                        size="sm"
                                        onClick={() => handleDelete(n.id)}
                                    >
                                        {t('common.delete')}
                                    </Button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Layout>
    );
}
