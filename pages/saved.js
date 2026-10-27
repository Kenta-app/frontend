import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import clsx from 'clsx';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { getSavedNews, deleteSavedNews } from '../services/api';
import { getCredibilityBadge, getNewsDisplayTitle, getSentimentBadge } from '../lib/mappers/news';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { formatRelativeTime } from '../lib/time';
import { trackNewsDetailClick } from '../lib/trackNewsDetailClick';

export default function SavedNewsPage() {
    const router = useRouter();
    const { user, loading: authLoading, getUserId } = useAuth();
    const i18n = useI18n();
    const { t } = i18n;
    const [saved, setSaved] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => { if (!authLoading && !user) router.replace('/login'); }, [authLoading, user, router]);
    useEffect(() => {
        if (!user) return undefined;
        let mounted = true;
        setLoading(true);
        getSavedNews(getUserId()).then((data) => { if (mounted) { setSaved(data); setLoading(false); } }).catch((err) => { if (mounted) { setError(err?.message || 'Error'); setLoading(false); } });
        return () => { mounted = false; };
    }, [user, getUserId]);

    const handleDelete = async (newsId) => {
        try { await deleteSavedNews(newsId, getUserId()); setSaved((prev) => prev.filter((n) => n.newsId !== newsId)); }
        catch (err) { setError(err?.message); }
    };
    if (!user) return null;

    return <Layout>
        <Head><title>{t('profile.savedNews')} — Kenta</title></Head>
        <div className="mb-6 flex items-end justify-between gap-4">
            <div><p className="mb-2 text-xs font-bold uppercase tracking-[.14em] text-primary">{t('profile.library')}</p><h1 className="text-3xl font-black tracking-[-.03em]">{t('profile.savedNews')}</h1></div>
            {!loading && <span className="rounded-full border border-[color:var(--color-border)] bg-[color:var(--color-surface)] px-3 py-1.5 text-xs font-bold text-[color:var(--color-ink-soft)]">{saved.length}</span>}
        </div>
        {error && <p className="mb-4 text-sm text-danger">{error}</p>}
        {loading ? <div className="space-y-3" role="status">{[1,2].map((item) => <div key={item} className="k-card animate-pulse p-5"><div className="mb-3 h-3 w-1/5 rounded bg-[color:var(--color-surface-soft)]"/><div className="mb-3 h-5 w-3/4 rounded bg-[color:var(--color-surface-soft)]"/><div className="h-5 w-1/4 rounded bg-[color:var(--color-surface-soft)]"/></div>)}</div> : saved.length === 0 ? <div className="k-card px-6 py-14 text-center"><div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary-50 text-primary"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z"/></svg></div><p className="font-bold">{t('profile.noSavedNews')}</p><Button className="mt-5" variant="secondary" size="sm" onClick={() => router.push('/home')}>{t('profile.exploreNews')}</Button></div> : <ul className="flex flex-col gap-3">{saved.map((n) => {
            const cred = getCredibilityBadge(n, t); const sent = getSentimentBadge(n, t);
            const displayTitle = getNewsDisplayTitle(n, t);
            const tone = { fake: 'bg-danger', unreliable: 'bg-warning', trusted: 'bg-success', unassessed: 'bg-primary' }[n.credibility] || 'bg-[color:var(--color-border)]';
            return <li key={n.favoriteId || n.id} className="k-card group relative flex flex-col gap-4 overflow-hidden p-5 transition-all hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_12px_30px_rgba(24,24,47,.09)] md:flex-row md:items-center"><span className={clsx('absolute inset-y-0 left-0 w-1', tone)}/><div className="min-w-0 flex-1"><div className="mb-1 flex items-center gap-2 text-xs text-[color:var(--color-ink-mute)]"><span className="font-semibold">{n.source}</span><span>·</span><span>{formatRelativeTime(n.time, i18n)}</span></div><Link href={{ pathname: '/news', query: { id: n.id } }} onClick={() => trackNewsDetailClick(n.newsId, user)}><h2 className="mb-3 pr-8 text-[15px] font-bold leading-snug transition group-hover:text-primary md:text-base">{displayTitle}</h2></Link><div className="flex flex-wrap gap-2"><Badge tone={cred.tone} dot>{cred.label}</Badge>{sent && <Badge tone={sent.tone}>{sent.label}</Badge>}</div></div><Button variant="ghost" size="sm" className="self-start text-[color:var(--color-ink-mute)] hover:bg-red-50 hover:text-danger md:self-center" aria-label={`${t('profile.removeSaved')}: ${displayTitle}`} onClick={() => handleDelete(n.newsId)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg><span className="md:sr-only">{t('profile.removeSaved')}</span></Button></li>;
        })}</ul>}
    </Layout>;
}
