import Head from 'next/head';
import Link from 'next/link';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import { useI18n } from '../context/I18nContext';

function FeatureCard({ icon, title, desc }) {
    return (
        <div className="k-card p-6 flex flex-col items-center text-center gap-2">
            <span className="text-3xl">{icon}</span>
            <h3 className="font-bold text-[color:var(--color-ink)]">{title}</h3>
            <p className="text-sm text-[color:var(--color-ink-soft)]">{desc}</p>
        </div>
    );
}

export default function LandingPage() {
    const { t } = useI18n();
    return (
        <Layout maxWidth="max-w-3xl">
            <Head>
                <title>Kenta — {t('landing.title')}</title>
            </Head>
            <div className="flex flex-col items-center text-center gap-6">
                <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center text-3xl dark:bg-primary-700/30">
                    📰
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold leading-tight max-w-2xl">
                    {t('landing.title')}
                </h1>
                <p className="text-[color:var(--color-ink-soft)] max-w-xl">
                    {t('landing.subtitle')}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mt-4">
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

                <div className="w-full flex flex-col gap-3 mt-4">
                    <Link href="/register">
                        <Button size="xl" className="w-full">
                            {t('landing.start')}
                        </Button>
                    </Link>
                    <Link href="/login">
                        <Button variant="outline" size="xl" className="w-full">
                            {t('landing.loginCta')}
                        </Button>
                    </Link>
                </div>
            </div>
        </Layout>
    );
}
