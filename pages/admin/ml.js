import { useEffect, useState } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { getMlHealth, analyzeText, predictText } from '../../services/api';
import { useModeratorGuard } from '../../lib/useModeratorGuard';
import { useI18n } from '../../context/I18nContext';

export default function AdminMlPage() {
    const { t } = useI18n();
    const { ready } = useModeratorGuard();
    const [health, setHealth] = useState(null);
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [text, setText] = useState('');
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!ready) return;
        getMlHealth().then(setHealth).catch(() => setHealth(null));
    }, [ready]);

    const handleAnalyze = async () => {
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await analyzeText({
                title: title || null,
                content: content || null,
                text: text || null,
                include_summary: true,
            });
            setResult(data);
        } catch (err) {
            setError(err?.message);
        } finally {
            setLoading(false);
        }
    };

    const handlePredict = async () => {
        setLoading(true);
        setError(null);
        setResult(null);
        try {
            const data = await predictText(text || content || title);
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
                <title>{t('admin.sections.ml')} — Kenta</title>
            </Head>
            <h1 className="text-2xl font-extrabold mb-6">{t('admin.sections.ml')}</h1>

            {health && (
                <pre className="k-card p-4 mb-6 text-xs overflow-x-auto">
                    {JSON.stringify(health, null, 2)}
                </pre>
            )}

            <div className="k-card p-5 flex flex-col gap-4">
                <Input label={t('admin.mlTitle')} value={title} onChange={(e) => setTitle(e.target.value)} />
                <label className="flex flex-col gap-1 text-sm">
                    <span className="font-semibold">{t('admin.mlContent')}</span>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        rows={4}
                        className="border border-[color:var(--color-border)] rounded-lg px-3 py-2 bg-[color:var(--color-surface)]"
                    />
                </label>
                <Input
                    label={t('admin.mlText')}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <div className="flex gap-3">
                    <Button disabled={loading} onClick={handleAnalyze}>
                        {t('admin.analyze')}
                    </Button>
                    <Button variant="outline" disabled={loading} onClick={handlePredict}>
                        {t('admin.predict')}
                    </Button>
                </div>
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
