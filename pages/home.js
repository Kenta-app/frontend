// feed de noticias — ruta /home
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Layout from '../components/layout/Layout';
import FilterChips from '../components/news/FilterChips';
import NewsCard from '../components/news/NewsCard';
import Button from '../components/ui/Button';
import { getNews } from '../services/api';
import { useI18n } from '../context/I18nContext';

const PAGE_SIZE = 20;

export default function HomePage() {
    const { t } = useI18n();
    const [filter, setFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [news, setNews] = useState([]);
    const [meta, setMeta] = useState({ count: 0, page: 1, pageSize: PAGE_SIZE });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // al cambiar filtro, vuelve a la primera página
    useEffect(() => {
        setPage(1);
    }, [filter]);

    // carga noticias paginadas del api y aplica filtro en cliente
    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(null);
        getNews({ filter, page, pageSize: PAGE_SIZE })
            .then((data) => {
                if (mounted) {
                    setNews(data.items);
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
    }, [filter, page]);

    const totalPages = Math.max(1, Math.ceil(meta.count / meta.pageSize));

    return (
        <Layout>
            <Head>
                <title>Kenta — Home</title>
            </Head>
            <div className="mb-6">
                <FilterChips value={filter} onChange={setFilter} />
            </div>

            {error && <p className="text-danger text-sm mb-4">{error}</p>}

            {loading ? (
                <p className="text-[color:var(--color-ink-mute)]">{t('common.loading')}</p>
            ) : news.length === 0 ? (
                <p className="text-[color:var(--color-ink-mute)]">{t('home.noResults')}</p>
            ) : (
                <div className="flex flex-col gap-4">
                    {news.map((n) => (
                        <NewsCard key={n.id} news={n} />
                    ))}
                </div>
            )}

            {/* paginación */}
            {!loading && meta.count > PAGE_SIZE && (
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
