import { useEffect, useState } from 'react';
import Head from 'next/head';
import Layout from '../components/layout/Layout';
import FilterChips from '../components/news/FilterChips';
import NewsCard from '../components/news/NewsCard';
import { getNews } from '../services/api';
import { useI18n } from '../context/I18nContext';

export default function HomePage() {
    const { t } = useI18n();
    const [filter, setFilter] = useState('all');
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        getNews({ filter }).then((data) => {
            if (mounted) {
                setNews(data);
                setLoading(false);
            }
        });
        return () => {
            mounted = false;
        };
    }, [filter]);

    return (
        <Layout>
            <Head>
                <title>Kenta — Home</title>
            </Head>
            <div className="mb-6">
                <FilterChips value={filter} onChange={setFilter} />
            </div>

            {loading ? (
                <p className="text-[color:var(--color-ink-mute)]">{t('common.loading')}</p>
            ) : (
                <div className="flex flex-col gap-4">
                    {news.map((n) => (
                        <NewsCard key={n.id} news={n} />
                    ))}
                </div>
            )}
        </Layout>
    );
}
