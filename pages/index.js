import { useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { getPostAuthPath } from '../lib/mappers/user';

function FeatureCard({ icon, title, desc }) {
    return (
        <div className="group rounded-2xl border border-[color:var(--color-border)] bg-[color:var(--color-surface)]/80 p-5 text-left transition hover:-translate-y-1 hover:shadow-card">
            <span className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-primary-100 text-xl dark:bg-primary-700/30">{icon}</span>
            <h3 className="font-bold text-[color:var(--color-ink)] mb-1">{title}</h3>
            <p className="text-sm leading-relaxed text-[color:var(--color-ink-soft)]">{desc}</p>
        </div>
    );
}

export default function LandingPage() {
    const { t } = useI18n();
    const router = useRouter();
    const { user, loading } = useAuth();

    useEffect(() => {
        if (!loading && user) router.replace(getPostAuthPath(user));
    }, [loading, user, router]);

    if (loading || user) {
        return (
            <div className="grid min-h-screen place-items-center bg-[color:var(--color-bg)] text-sm font-semibold text-[color:var(--color-ink-mute)]" role="status">
                {t('common.loading')}
            </div>
        );
    }

    return (
        <Layout maxWidth="max-w-6xl">
            <Head>
                <title>Kenta — {t('landing.title')}</title>
            </Head>
            <div className="py-8 md:py-16">
                <section className="grid lg:grid-cols-[1.05fr_.95fr] gap-10 lg:gap-16 items-center">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-bold text-primary-700 dark:bg-primary-700/20 dark:text-primary-200 dark:border-primary-700 mb-6">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            {t('landing.eyebrow')}
                        </div>
                        <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-black tracking-[-.035em] leading-[1.05] max-w-2xl">
                            {t('landing.heroTitle')}
                        </h1>
                        <p className="text-lg leading-relaxed text-[color:var(--color-ink-soft)] max-w-xl mt-6">
                            {t('landing.subtitle')}
                        </p>
                        <div className="flex flex-col sm:flex-row gap-3 mt-8">
                            <Link href="/register"><Button size="xl" className="w-full sm:w-auto">{t('landing.start')} <span aria-hidden="true">→</span></Button></Link>
                            <Link href="/login"><Button variant="outline" size="xl" className="w-full sm:w-auto">{t('landing.accountCta')}</Button></Link>
                        </div>
                        <div className="flex flex-wrap gap-x-6 gap-y-2 mt-6 text-sm text-[color:var(--color-ink-mute)]">
                            <span>✓ Análisis automatizado</span><span>✓ Fuentes contrastadas</span><span>✓ Lectura clara</span>
                        </div>
                    </div>
                    <div className="relative">
                        <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-br from-primary/20 to-cyan-400/10 blur-2xl" />
                        <div className="k-card relative overflow-hidden p-5 md:p-7">
                            <div className="flex items-center justify-between border-b border-[color:var(--color-border)] pb-4 mb-5">
                                <div><p className="text-xs font-bold uppercase tracking-[.14em] text-primary">{t('landing.analysisLabel')}</p><p className="font-bold mt-1">{t('landing.analysisTitle')}</p></div>
                                <span className="rounded-full bg-success-soft px-3 py-1 text-xs font-bold text-green-700">{t('landing.highConfidence')}</span>
                            </div>
                            <div className="space-y-4">
                                <div className="h-3 w-4/5 rounded bg-[color:var(--color-surface-soft)]" /><div className="h-3 w-full rounded bg-[color:var(--color-surface-soft)]" /><div className="h-3 w-2/3 rounded bg-[color:var(--color-surface-soft)]" />
                                <div className="grid grid-cols-2 gap-3 pt-3"><div className="rounded-xl bg-primary-50 dark:bg-primary-700/20 p-4"><p className="text-xs text-[color:var(--color-ink-mute)]">Riesgo estimado</p><p className="text-2xl font-black text-primary mt-1">8%</p></div><div className="rounded-xl bg-[color:var(--color-surface-soft)] p-4"><p className="text-xs text-[color:var(--color-ink-mute)]">Relación con el titular</p><p className="text-lg font-black mt-2">Contextualiza</p></div></div>
                                <p className="rounded-xl border border-[color:var(--color-border)] p-4 text-sm leading-relaxed text-[color:var(--color-ink-soft)]">Contexto, señales de confiabilidad y fuentes en una sola vista para decidir con más criterio.</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mt-20 md:mt-28">
                    <div className="text-center mb-8"><p className="text-xs font-bold uppercase tracking-[.16em] text-primary">{t('landing.featuresEyebrow')}</p><h2 className="text-2xl md:text-3xl font-extrabold mt-2">{t('landing.featuresTitle')}</h2></div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
                    <FeatureCard
                        icon="🧠"
                        title={t('landing.features.ai.title')}
                        desc={t('landing.features.ai.desc')}
                    />
                    <FeatureCard
                        icon="📊"
                        title={t('landing.features.sentiment.title')}
                        desc={t('landing.features.sentiment.desc')}
                    />
                    <FeatureCard
                        icon="✓"
                        title={t('landing.features.verified.title')}
                        desc={t('landing.features.verified.desc')}
                    />
                    <FeatureCard
                        icon="💾"
                        title={t('landing.features.history.title')}
                        desc={t('landing.features.history.desc')}
                    />
                    </div>
                </section>
            </div>
        </Layout>
    );
}
