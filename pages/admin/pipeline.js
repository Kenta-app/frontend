import { useState } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { runPipeline, reprocessRawNews, refreshNews } from '../../services/api';
import { useModeratorGuard } from '../../lib/useModeratorGuard';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';

export default function AdminPipelinePage() {
    const { t } = useI18n();
    const { ready } = useModeratorGuard();
    const { getUserId } = useAuth();
    const [sourceId, setSourceId] = useState('');
    const [rawNewsId, setRawNewsId] = useState('');
    const [newsId, setNewsId] = useState('');
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const runAction = async (fn) => {
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await fn();
            setResult(data);
        } catch (err) {
            setError(err?.message);
        } finally {
            setLoading(false);
        }
    };

    if (!ready) return null;

    return (
        <Layout showBack maxWidth="max-w-3xl">
            <Head>
                <title>{t('admin.sections.pipeline')} — Kenta</title>
            </Head>
            <h1 className="text-2xl font-extrabold mb-6">{t('admin.sections.pipeline')}</h1>

            <div className="flex flex-col gap-6">
                <section className="k-card p-5 flex flex-col gap-3">
                    <h2 className="font-bold">{t('admin.runPipeline')}</h2>
                    <Input
                        label={t('admin.sourceId')}
                        value={sourceId}
                        onChange={(e) => setSourceId(e.target.value)}
                    />
                    <Button
                        disabled={loading || !sourceId}
                        onClick={() =>
                            runAction(() => runPipeline(sourceId, getUserId()))
                        }
                    >
                        {t('admin.runPipeline')}
                    </Button>
                </section>

                <section className="k-card p-5 flex flex-col gap-3">
                    <h2 className="font-bold">{t('admin.reprocess')}</h2>
                    <Input
                        label={t('admin.rawNewsId')}
                        value={rawNewsId}
                        onChange={(e) => setRawNewsId(e.target.value)}
                    />
                    <Button
                        disabled={loading || !rawNewsId}
                        onClick={() =>
                            runAction(() => reprocessRawNews(rawNewsId, getUserId()))
                        }
                    >
                        {t('admin.reprocess')}
                    </Button>
                </section>

                <section className="k-card p-5 flex flex-col gap-3">
                    <h2 className="font-bold">{t('admin.refreshNews')}</h2>
                    <Input
                        label={t('admin.newsId')}
                        value={newsId}
                        onChange={(e) => setNewsId(e.target.value)}
                    />
                    <Button
                        disabled={loading || !newsId}
                        onClick={() =>
                            runAction(() => refreshNews(newsId, getUserId()))
                        }
                    >
                        {t('admin.refreshNews')}
                    </Button>
                </section>
            </div>

            {error && <p className="text-danger text-sm mt-4">{error}</p>}
            {result && (
                <pre className="k-card p-4 mt-4 text-xs overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify(result, null, 2)}
                </pre>
            )}
        </Layout>
    );
}
