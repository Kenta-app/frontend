import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { createSource } from '../../services/api';
import { useModeratorGuard } from '../../lib/useModeratorGuard';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';

export default function AdminSourcesPage() {
    const { t } = useI18n();
    const { ready } = useModeratorGuard();
    const { getUserId } = useAuth();
    const [form, setForm] = useState({
        name: '',
        baseUrl: '',
        type: 'web',
        parserKey: '',
        sourceAccount: '',
    });
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await createSource(
                {
                    name: form.name,
                    baseUrl: form.baseUrl,
                    type: form.type,
                    parserKey: form.parserKey,
                    sourceAccount: form.sourceAccount || null,
                },
                getUserId()
            );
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
                <title>{t('admin.sections.sources')} — Kenta</title>
            </Head>
            <h1 className="text-2xl font-extrabold mb-6">{t('admin.sections.sources')}</h1>

            <form onSubmit={handleSubmit} className="k-card p-6 flex flex-col gap-4">
                <Input
                    label={t('admin.sourceName')}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                />
                <Input
                    label={t('admin.baseUrl')}
                    value={form.baseUrl}
                    onChange={(e) => setForm({ ...form, baseUrl: e.target.value })}
                    required
                />
                <label className="flex flex-col gap-1 text-sm">
                    <span className="font-semibold">{t('admin.sourceType')}</span>
                    <select
                        value={form.type}
                        onChange={(e) => setForm({ ...form, type: e.target.value })}
                        className="border border-[color:var(--color-border)] rounded-lg px-3 py-2 bg-[color:var(--color-surface)]"
                    >
                        <option value="web">web</option>
                        <option value="social">social</option>
                        <option value="twitter">twitter</option>
                    </select>
                </label>
                <Input
                    label={t('admin.parserKey')}
                    value={form.parserKey}
                    onChange={(e) => setForm({ ...form, parserKey: e.target.value })}
                    required
                />
                <Input
                    label={t('admin.sourceAccount')}
                    value={form.sourceAccount}
                    onChange={(e) => setForm({ ...form, sourceAccount: e.target.value })}
                />
                {error && <p className="text-danger text-sm">{error}</p>}
                <Button type="submit" disabled={loading}>
                    {loading ? t('common.loading') : t('admin.createSource')}
                </Button>
            </form>

            {result && (
                <div className="k-card p-5 mt-6">
                    <p className="font-semibold mb-2">{t('admin.sourceCreated')}</p>
                    <p className="text-sm">ID: {result.sourceId}</p>
                    <Link href={`/admin/ingestion/${result.sourceId}`}>
                        <Button variant="outline" size="sm" className="mt-3">
                            {t('admin.runIngestion')}
                        </Button>
                    </Link>
                </div>
            )}
        </Layout>
    );
}
