import { useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../../components/layout/Layout';
import Button from '../../../components/ui/Button';
import { runIngestion } from '../../../services/api';
import { useModeratorGuard } from '../../../lib/useModeratorGuard';
import { useAuth } from '../../../context/AuthContext';
import { useI18n } from '../../../context/I18nContext';

export default function AdminIngestionPage() {
    const router = useRouter();
    const { sourceId } = router.query;
    const { t } = useI18n();
    const { ready } = useModeratorGuard();
    const { getUserId } = useAuth();
    const [items, setItems] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleRun = async () => {
        if (!sourceId) return;
        setLoading(true);
        setError(null);
        try {
            const data = await runIngestion(sourceId, getUserId());
            setItems(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err?.message);
        } finally {
            setLoading(false);
        }
    };

    if (!ready) return null;

    return (
        <Layout showBack>
            <Head>
                <title>{t('admin.ingestionTitle', { id: sourceId })} — Kenta</title>
            </Head>
            <h1 className="text-2xl font-extrabold mb-4">
                {t('admin.ingestionTitle', { id: sourceId })}
            </h1>
            <Button onClick={handleRun} disabled={loading || !sourceId} className="mb-6">
                {loading ? t('common.loading') : t('admin.runIngestion')}
            </Button>
            {error && <p className="text-danger text-sm mb-4">{error}</p>}
            {items && (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm k-card">
                        <thead>
                            <tr className="border-b border-[color:var(--color-border)]">
                                <th className="p-3 text-left">ID</th>
                                <th className="p-3 text-left">{t('admin.titleCol')}</th>
                                <th className="p-3 text-left">URL</th>
                                <th className="p-3 text-left">{t('admin.status')}</th>
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((row) => (
                                <tr key={row.newsRawId} className="border-b border-[color:var(--color-border)]">
                                    <td className="p-3">{row.newsRawId}</td>
                                    <td className="p-3 max-w-xs truncate">{row.titleRaw}</td>
                                    <td className="p-3 max-w-xs truncate">
                                        <a
                                            href={row.originalUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-primary hover:underline"
                                        >
                                            {row.originalUrl}
                                        </a>
                                    </td>
                                    <td className="p-3">{row.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {items.length === 0 && (
                        <p className="p-4 text-[color:var(--color-ink-mute)]">{t('admin.noItems')}</p>
                    )}
                </div>
            )}
        </Layout>
    );
}
