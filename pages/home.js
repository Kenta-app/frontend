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

export default function HomePage() {
    const { t } = useI18n();
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState(EMPTY_SEARCH);
    const [sources, setSources] = useState([]);
    const [allItems, setAllItems] = useState([]);
    const [meta, setMeta] = useState({ count: 0, page: 1, pageSize: PAGE_SIZE });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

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

    const handleClearSearch = () => setSearch(EMPTY_SEARCH);

    return (
        <Layout>
            <Head>
                <title>Kenta — Home</title>
            </Head>

            <NewsSearchBar
                value={search}
                onChange={setSearch}
                onClear={handleClearSearch}
                hasActiveFilters={hasActiveFilters}
                sources={sources}
            />

            {error && <p className="text-danger text-sm mb-4">{error}</p>}

            {loading ? (
                <p className="text-[color:var(--color-ink-mute)]">{t('common.loading')}</p>
            ) : displayItems.length === 0 ? (
                <p className="text-[color:var(--color-ink-mute)]">{t('home.noResults')}</p>
            ) : (
                <div className="flex flex-col gap-4">
                    {displayItems.map((n) => (
                        <NewsCard key={n.id} news={n} />
                    ))}
                </div>
            )}

            {showPagination && (
                <div className="flex items-center justify-center gap-3 mt-8">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                        {t('home.prevPage')}
                    </Button>
                    <span className="text-sm text-[color:var(--color-ink-soft)]">
                        {t('home.pageOf', { page, total: totalPages })}
                    </span>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => p + 1)}
                    >
                        {t('home.nextPage')}
                    </Button>
                </div>
            )}
        </Layout>
    );
}
