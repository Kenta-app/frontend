// Feed de noticias — ruta /home
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import Layout from '../components/layout/Layout';
import NewsCard from '../components/news/NewsCard';
import NewsSearchBar from '../components/news/NewsSearchBar';
import Button from '../components/ui/Button';
import { getNews, getSources } from '../services/api';
import { useI18n } from '../context/I18nContext';

const PAGE_SIZE = 20;
const EMPTY_SEARCH = { title: '', sourceId: '', timeRange: 'all', showHighRisk: false };
const GUIDE_STORAGE_KEY = 'kenta:feed-guide-dismissed:v1';

export default function HomePage() {
    const { t } = useI18n();
    const [search, setSearch] = useState(EMPTY_SEARCH);
    const [sources, setSources] = useState([]);
    const [items, setItems] = useState([]);
    const [count, setCount] = useState(0);
    const [nextCursor, setNextCursor] = useState(null);
    const [debouncedTitle, setDebouncedTitle] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('list');
    const [showGuide, setShowGuide] = useState(false);
    const sentinelRef = useRef(null);
    const requestVersion = useRef(0);
    const moreInFlight = useRef(false);

    const hasActiveFilters = Boolean(search.title.trim() || search.sourceId || search.timeRange !== 'all' || search.showHighRisk);

    useEffect(() => {
        getSources().then(setSources).catch(() => setSources([]));
        try {
            setShowGuide(window.localStorage.getItem(GUIDE_STORAGE_KEY) !== 'true');
        } catch {
            setShowGuide(true);
        }
    }, []);

    const dismissGuide = () => {
        setShowGuide(false);
        try {
            window.localStorage.setItem(GUIDE_STORAGE_KEY, 'true');
        } catch {
            /* The guide can still be dismissed for the current visit. */
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedTitle(search.title.trim()), 300);
        return () => clearTimeout(timer);
    }, [search.title]);

    const query = useMemo(() => ({
        title: debouncedTitle,
        sourceId: search.sourceId ? Number(search.sourceId) : undefined,
        timeRange: search.timeRange,
        riskLevels: search.showHighRisk
            ? ['likely_real', 'indeterminate', 'likely_fake', 'not_assessed']
            : ['likely_real', 'indeterminate', 'not_assessed'],
    }), [debouncedTitle, search.sourceId, search.timeRange, search.showHighRisk]);

    useEffect(() => {
        let active = true;
        requestVersion.current += 1;
        moreInFlight.current = false;
        setLoading(true);
        setLoadingMore(false);
        setError(null);
        setItems([]);
        setCount(0);
        setNextCursor(null);

        getNews({ pageSize: PAGE_SIZE, ...query })
            .then((data) => {
                if (!active) return;
                setItems(data.items);
                setCount(data.count);
                setNextCursor(data.nextCursor);
                setLoading(false);
            })
            .catch((err) => {
                if (!active) return;
                setError(err?.message || 'Error');
                setLoading(false);
            });

        return () => { active = false; };
    }, [query]);

    const loadMore = useCallback(() => {
        if (!nextCursor || loading || moreInFlight.current) return;
        moreInFlight.current = true;
        const version = requestVersion.current;
        setLoadingMore(true);
        setError(null);
        getNews({ pageSize: PAGE_SIZE, ...query, cursor: nextCursor })
            .then((data) => {
                if (version !== requestVersion.current) return;
                setItems((previous) => {
                    const seen = new Set(previous.map((item) => item.id));
                    return [...previous, ...data.items.filter((item) => !seen.has(item.id))];
                });
                setCount(data.count);
                setNextCursor(data.nextCursor);
            })
            .catch((err) => {
                if (version === requestVersion.current) setError(err?.message || 'Error');
            })
            .finally(() => {
                if (version !== requestVersion.current) return;
                moreInFlight.current = false;
                setLoadingMore(false);
            });
    }, [loading, nextCursor, query]);

    useEffect(() => {
        if (!nextCursor || loading || loadingMore || error || !sentinelRef.current || typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver((entries) => {
            if (entries[0]?.isIntersecting) loadMore();
        }, { rootMargin: '400px' });
        observer.observe(sentinelRef.current);
        return () => observer.disconnect();
    }, [nextCursor, loading, loadingMore, error, loadMore]);

    return (
        <Layout>
            <Head><title>Kenta — Noticias con contexto</title></Head>

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h1 className="max-w-2xl text-2xl font-black tracking-[-.025em] md:text-3xl">{t('home.title')}</h1>
                {!loading && <p className="text-sm font-semibold text-[color:var(--color-ink-mute)]">{t('home.results', { count })}</p>}
            </div>

            {showGuide && <section className="k-card mb-5 border-primary/20 p-5 md:p-6" aria-labelledby="feed-guide-title">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <p className="k-label mb-1">{t('home.guide.eyebrow')}</p>
                        <h2 id="feed-guide-title" className="text-lg font-black">{t('home.guide.title')}</h2>
                    </div>
                    <button type="button" onClick={dismissGuide} className="rounded-lg px-2 py-1 text-sm font-bold text-[color:var(--color-ink-mute)] hover:bg-[color:var(--color-surface-soft)] hover:text-[color:var(--color-ink)]" aria-label={t('home.guide.dismiss')}>
                        ×
                    </button>
                </div>
                <ol className="mt-4 grid gap-3 md:grid-cols-3">
                    {[1, 2, 3].map((step) => <li key={step} className="rounded-xl bg-[color:var(--color-surface-soft)] p-4">
                        <span className="mb-2 grid h-7 w-7 place-items-center rounded-full bg-primary text-xs font-black text-white">{step}</span>
                        <h3 className="text-sm font-extrabold">{t(`home.guide.step${step}Title`)}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-[color:var(--color-ink-soft)]">{t(`home.guide.step${step}Text`)}</p>
                    </li>)}
                </ol>
                <Button type="button" variant="secondary" size="sm" className="mt-4" onClick={dismissGuide}>{t('home.guide.confirm')}</Button>
            </section>}

            <NewsSearchBar value={search} onChange={setSearch} onClear={() => setSearch(EMPTY_SEARCH)} hasActiveFilters={hasActiveFilters} sources={sources} viewMode={viewMode} onViewModeChange={setViewMode} />

            {error && <p className="text-danger text-sm mb-4" role="alert">{error}</p>}

            {loading ? (
                <div className="space-y-4" role="status" aria-label={t('common.loading')}>
                    {[1, 2, 3].map((item) => <div key={item} className="k-card p-6 animate-pulse"><div className="h-3 w-1/4 bg-[color:var(--color-surface-soft)] rounded mb-4"/><div className="h-6 w-3/4 bg-[color:var(--color-surface-soft)] rounded mb-3"/><div className="h-3 w-full bg-[color:var(--color-surface-soft)] rounded mb-2"/><div className="h-3 w-2/3 bg-[color:var(--color-surface-soft)] rounded"/></div>)}
                </div>
            ) : items.length === 0 && !error ? (
                <div className="k-card py-14 px-6 text-center"><div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-primary-50 text-xl">⌕</div><h2 className="font-bold text-lg">{t('home.noResults')}</h2><p className="text-sm text-[color:var(--color-ink-mute)] mt-1 mb-5">{t('home.emptyHint')}</p>{hasActiveFilters && <Button variant="outline" size="sm" onClick={() => setSearch(EMPTY_SEARCH)}>{t('home.search.clear')}</Button>}</div>
            ) : items.length > 0 && (
                <div className="flex flex-col gap-5">
                    <NewsCard news={items[0]} variant={viewMode} featured />
                    <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-3 sm:gap-4' : 'flex flex-col gap-4'}>
                        {items.slice(1).map((item) => <NewsCard key={item.id} news={item} variant={viewMode} />)}
                    </div>
                </div>
            )}

            {nextCursor && <div ref={sentinelRef} className="mt-8 flex flex-col items-center gap-3" aria-live="polite">
                {loadingMore && <p className="text-sm text-[color:var(--color-ink-mute)]">{t('common.loading')}</p>}
                <Button variant="outline" size="sm" disabled={loadingMore} onClick={loadMore}>{t('home.loadMore')}</Button>
            </div>}
        </Layout>
    );
}
