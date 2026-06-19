import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '../../components/layout/Layout';
import { getHealth } from '../../services/api';
import { useModeratorGuard } from '../../lib/useModeratorGuard';
import { useI18n } from '../../context/I18nContext';

const SECTIONS = [
    { href: '/admin/sources', key: 'sources' },
    { href: '/admin/pipeline', key: 'pipeline' },
    { href: '/admin/ml', key: 'ml' },
    { href: '/admin/justifications', key: 'justifications' },
];

export default function AdminIndexPage() {
    const { t } = useI18n();
    const { ready } = useModeratorGuard();
    const [health, setHealth] = useState(null);

    useEffect(() => {
        if (!ready) return;
        getHealth().then(setHealth).catch(() => setHealth(null));
    }, [ready]);

    if (!ready) return null;

    return (
        <Layout>
            <Head>
                <title>{t('admin.title')} — Kenta</title>
            </Head>
            <h1 className="text-3xl font-extrabold mb-2">{t('admin.title')}</h1>
            <p className="text-[color:var(--color-ink-soft)] mb-6">{t('admin.subtitle')}</p>

            {health && (
                <div className="k-card p-5 mb-6 text-sm">
                    <p>
                        <strong>{t('admin.healthStatus')}:</strong> {health.status}
                    </p>
                    <p>
                        <strong>{t('admin.classifierReady')}:</strong>{' '}
                        {health.classifierReady ? '✓' : '✗'}
                    </p>
                    <p>
                        <strong>{t('admin.schedulerEnabled')}:</strong>{' '}
                        {health.schedulerEnabled ? '✓' : '✗'}
                    </p>
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {SECTIONS.map((s) => (
                    <Link key={s.href} href={s.href} className="k-card p-6 hover:shadow-md transition">
                        <h2 className="font-bold text-lg mb-1">{t(`admin.sections.${s.key}`)}</h2>
                        <p className="text-sm text-[color:var(--color-ink-soft)]">
                            {t(`admin.sections.${s.key}Desc`)}
                        </p>
                    </Link>
                ))}
            </div>
        </Layout>
    );
}
