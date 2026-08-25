// feed de noticias — ruta /home
import { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import Layout from '../components/layout/Layout';
import NewsCard from '../components/news/NewsCard';
import NewsSearchBar from '../components/news/NewsSearchBar';
import Button from '../components/ui/Button';
import { getNews, getSources } from '../services/api';
import { searchNewsItems } from '../lib/mappers/news';
import { useI18n } from '../context/I18nContext';

const PAGE_SIZE = 20;
const SEARCH_FETCH_SIZE = 100;

const EMPTY_SEARCH = { title: '', sourceId: '', timeRange: 'all' };

function getPaginationItems(currentPage, totalPages) {
    const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
    const orderedPages = [...pages]
        .filter((pageNumber) => pageNumber >= 1 && pageNumber <= totalPages)
        .sort((a, b) => a - b);

    return orderedPages.reduce((items, pageNumber, index) => {
        if (index > 0 && pageNumber - orderedPages[index - 1] > 1) items.push('ellipsis');
        items.push(pageNumber);
        return items;
    }, []);
}

export default function HomePage() {
    const { t } = useI18n();
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState(EMPTY_SEARCH);
    const [sources, setSources] = useState([]);
    const [allItems, setAllItems] = useState([]);
    const [meta, setMeta] = useState({ count: 0, page: 1, pageSize: PAGE_SIZE });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('list');

    const hasActiveFilters =
        search.title.trim() !== '' ||
        search.sourceId !== '' ||
        search.timeRange !== 'all';

    // carga fuentes para el dropdown
    useEffect(() => {
        getSources()
            .then(setSources)
            .catch(() => setSources([]));
    }, []);

    // al cambiar búsqueda, vuelve a la primera página
    useEffect(() => {
        setPage(1);
    }, [search.title, search.sourceId, search.timeRange]);

    // sin filtros: paginación del api; con filtros: trae más ítems y filtra en cliente
    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);

        const fetchPage = hasActiveFilters ? 1 : page;
        const fetchSize = hasActiveFilters ? SEARCH_FETCH_SIZE : PAGE_SIZE;
        const sourceId = search.sourceId ? Number(search.sourceId) : undefined;

        getNews({ page: fetchPage, pageSize: fetchSize, sourceId })
            .then((data) => {
                if (mounted) {
                    setAllItems(data.items);
                    setMeta({ count: data.count, page: data.page, pageSize: data.pageSize });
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
    }, [page, hasActiveFilters, search.sourceId]);

    const filteredItems = useMemo(
        () => searchNewsItems(allItems, search),
        [allItems, search]
    );

    const displayItems = useMemo(() => {
        if (!hasActiveFilters) return filteredItems;
        const start = (page - 1) * PAGE_SIZE;
        return filteredItems.slice(start, start + PAGE_SIZE);
    }, [filteredItems, hasActiveFilters, page]);

    const totalPages = hasActiveFilters
        ? Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE))
        : Math.max(1, Math.ceil(meta.count / meta.pageSize));

    const showPagination = !loading && (hasActiveFilters ? filteredItems.length > PAGE_SIZE : meta.count > PAGE_SIZE);
    const paginationItems = getPaginationItems(page, totalPages);

    const handleClearSearch = () => setSearch(EMPTY_SEARCH);

    return (
        <Layout>
            <Head>
                <title>Kenta — Noticias con contexto</title>
            </Head>

            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <h1 className="max-w-2xl text-2xl font-black tracking-[-.025em] md:text-3xl">{t('home.title')}</h1>
                {!loading && <p className="text-sm font-semibold text-[color:var(--color-ink-mute)]">{t('home.results', { count: hasActiveFilters ? filteredItems.length : meta.count })}</p>}
            </div>

            <NewsSearchBar
                value={search}
                onChange={setSearch}
                onClear={handleClearSearch}
                hasActiveFilters={hasActiveFilters}
                sources={sources}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
            />

            {error && <p className="text-danger text-sm mb-4">{error}</p>}

            {loading ? (
                <div className="space-y-4" role="status" aria-label={t('common.loading')}>
                    {[1, 2, 3].map((item) => <div key={item} className="k-card p-6 animate-pulse"><div className="h-3 w-1/4 bg-[color:var(--color-surface-soft)] rounded mb-4"/><div className="h-6 w-3/4 bg-[color:var(--color-surface-soft)] rounded mb-3"/><div className="h-3 w-full bg-[color:var(--color-surface-soft)] rounded mb-2"/><div className="h-3 w-2/3 bg-[color:var(--color-surface-soft)] rounded"/></div>)}
                </div>
            ) : displayItems.length === 0 ? (
                <div className="k-card py-14 px-6 text-center"><div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-primary-50 text-xl">⌕</div><h2 className="font-bold text-lg">{t('home.noResults')}</h2><p className="text-sm text-[color:var(--color-ink-mute)] mt-1 mb-5">{t('home.emptyHint')}</p>{hasActiveFilters && <Button variant="outline" size="sm" onClick={handleClearSearch}>{t('home.search.clear')}</Button>}</div>
            ) : (
                <div className="flex flex-col gap-5">
                    <NewsCard news={displayItems[0]} variant={viewMode} featured />
                    <div className={viewMode === 'grid' ? 'grid grid-cols-1 gap-4 md:grid-cols-2' : 'flex flex-col gap-4'}>
                        {displayItems.slice(1).map((n) => <NewsCard key={n.id} news={n} variant={viewMode} />)}
                    </div>
                </div>
            )}

            {showPagination && (
                <nav className="mt-8 flex items-center justify-center gap-1.5" aria-label="Paginación de noticias">
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-9 w-9 px-0"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        aria-label={t('home.prevPage')}
                    >
                        <span aria-hidden="true">←</span>
                    </Button>
                    {paginationItems.map((item, index) => item === 'ellipsis' ? (
                        <span key={`ellipsis-${index}`} className="w-7 text-center text-sm font-bold text-[color:var(--color-ink-mute)]" aria-hidden="true">…</span>
                    ) : (
                        <Button
                            key={item}
                            variant={item === page ? 'primary' : 'outline'}
                            size="sm"
                            className="h-9 min-w-9 px-2"
                            onClick={() => setPage(item)}
                            aria-current={item === page ? 'page' : undefined}
                            aria-label={`Ir a la página ${item}`}
                        >
                            {item}
                        </Button>
                    ))}
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-9 w-9 px-0"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => p + 1)}
                        aria-label={t('home.nextPage')}
                    >
                        <span aria-hidden="true">→</span>
                    </Button>
                </nav>
            )}
        </Layout>
    );
}
