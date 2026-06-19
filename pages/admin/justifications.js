import { useEffect, useState } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import {
    getJustificationCacheStats,
    clearJustificationCache,
    generateJustification,
} from '../../services/api';
import { useModeratorGuard } from '../../lib/useModeratorGuard';
import { useI18n } from '../../context/I18nContext';

export default function AdminJustificationsPage() {
    const { t } = useI18n();
    const { ready } = useModeratorGuard();
    const [stats, setStats] = useState(null);
    const [predictionId, setPredictionId] = useState('');
    const [clearId, setClearId] = useState('');
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const loadStats = () => {
        getJustificationCacheStats().then(setStats).catch(() => setStats(null));
    };

    useEffect(() => {
        if (!ready) return;
        loadStats();
    }, [ready]);

    const handleGenerate = async () => {
        if (!predictionId) return;
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await generateJustification({
                predictionId: Number(predictionId),
                includeContext: true,
                regenerate: false,
            });
            setResult(data);
            loadStats();
        } catch (err) {
            setError(err?.message);
        } finally {
            setLoading(false);
        }
    };

    const handleClear = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await clearJustificationCache(
                clearId ? Number(clearId) : undefined
            );
            setResult(data);
            loadStats();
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
                <title>{t('admin.sections.justifications')} — Kenta</title>
            </Head>
            <h1 className="text-2xl font-extrabold mb-6">{t('admin.sections.justifications')}</h1>

            {stats && (
                <pre className="k-card p-4 mb-6 text-xs overflow-x-auto">
                    {JSON.stringify(stats, null, 2)}
                </pre>
            )}

            <div className="flex flex-col gap-6">
                <section className="k-card p-5 flex flex-col gap-3">
                    <h2 className="font-bold">{t('admin.generateJustification')}</h2>
                    <Input
                        label={t('admin.predictionId')}
                        value={predictionId}
                        onChange={(e) => setPredictionId(e.target.value)}
                    />
                    <Button disabled={loading || !predictionId} onClick={handleGenerate}>
                        {t('admin.generateJustification')}
                    </Button>
                </section>

                <section className="k-card p-5 flex flex-col gap-3">
                    <h2 className="font-bold">{t('admin.clearCache')}</h2>
                    <Input
                        label={t('admin.predictionIdOptional')}
                        value={clearId}
                        onChange={(e) => setClearId(e.target.value)}
                    />
                    <Button variant="outline" disabled={loading} onClick={handleClear}>
                        {t('admin.clearCache')}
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
