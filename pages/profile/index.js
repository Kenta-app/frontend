// perfil de usuario — ruta /profile
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import clsx from 'clsx';
import Layout from '../../components/layout/Layout';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { getSavedNews, deleteSavedNews } from '../../services/api';
import { getCredibilityBadge, getSentimentBadge } from '../../lib/mappers/news';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { formatRelativeTime } from '../../lib/time';
import { trackNewsDetailClick } from '../../lib/trackNewsDetailClick';

export default function ProfilePage() {
    const router = useRouter();
    const { user, loading: authLoading, getUserId } = useAuth();
    const i18n = useI18n();
    const { t } = i18n;
    const [saved, setSaved] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!authLoading && !user) router.replace('/login');
    }, [authLoading, user, router]);

    useEffect(() => {
        if (!user) return undefined;
        let mounted = true;
        setLoading(true);
        setError(null);
        getSavedNews(getUserId())
            .then((data) => {
                if (mounted) {
                    setSaved(data);
                    setLoading(false);
                }
            })
            .catch((err) => {
                if (mounted) {
                    setError(err?.message || 'Error');
                    setLoading(false);
                }
            });
        return () => {
            mounted = false;
        };
    }, [user, getUserId]);

    const handleDelete = async (newsId) => {
        try {
            await deleteSavedNews(newsId, getUserId());
            setSaved((prev) => prev.filter((n) => n.newsId !== newsId));
        } catch (err) {
            setError(err?.message);
        }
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
                {t('profile.savedNewsCount', { count: saved.length })}
            </p>

            {error && <p className="text-danger text-sm mb-4">{error}</p>}

            {loading ? (
                <p className="text-[color:var(--color-ink-mute)]">{t('common.loading')}</p>
            ) : saved.length === 0 ? (
                <p className="text-[color:var(--color-ink-mute)]">{t('profile.noSavedNews')}</p>
            ) : (
                <ul className="flex flex-col gap-3">
                    {saved.map((n) => {
                        const cred = getCredibilityBadge(n, t);
                        const sent = getSentimentBadge(n, t);
                        const borderTone = {
                            fake: 'border-l-danger',
                            unreliable: 'border-l-warning',
                            trusted: 'border-l-success',
                        }[n.credibility] || 'border-l-success';

                        return (
                            <li
                                key={n.favoriteId || n.id}
                                className={clsx(
                                    'k-card border-l-4 p-4 flex flex-col md:flex-row md:items-center gap-4',
                                    borderTone
                                )}
                            >
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 text-xs text-[color:var(--color-ink-mute)] mb-1">
                                        <span className="font-semibold tracking-wide">{n.source}</span>
                                        <span>·</span>
                                        <span>{formatRelativeTime(n.time, i18n)}</span>
                                    </div>
                                    <Link
                                        href={`/news/${n.id}`}
                                        className="block group"
                                        onClick={() => trackNewsDetailClick(n.newsId ?? n.id, getUserId())}
                                    >
                                        <h3 className="font-bold mb-2 group-hover:text-primary transition">
                                            {n.title}
                                        </h3>
                                    </Link>
                                    <div className="flex flex-wrap gap-2">
                                        <Badge tone={cred.tone} dot>{cred.label}</Badge>
                                        <Badge tone={sent.tone}>{sent.label}</Badge>
                                    </div>
                                </div>
                                <Button
                                    variant="dangerOutline"
                                    size="sm"
                                    onClick={() => handleDelete(n.newsId)}
                                >
                                    {t('profile.removeSaved')}
                                </Button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </Layout>
    );
}
