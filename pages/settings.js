import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Toggle from '../components/ui/Toggle';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { useTheme } from '../context/ThemeContext';

function Section({ title, children }) {
    return (
        <section className="flex flex-col gap-4">
            <h2 className="k-label">{title}</h2>
            <div className="flex flex-col divide-y divide-[color:var(--color-border)]">
                {children}
            </div>
        </section>
    );
}

function Row({ title, desc, children }) {
    return (
        <div className="flex items-center justify-between gap-4 py-4">
            <div className="min-w-0">
                <p className="font-semibold">{title}</p>
                {desc && (
                    <p className="text-sm text-[color:var(--color-ink-soft)]">{desc}</p>
                )}
            </div>
            <div className="shrink-0">{children}</div>
        </div>
    );
}

export default function SettingsPage() {
    const router = useRouter();
    const { t, locale, setLocale } = useI18n();
    const { theme, toggleTheme } = useTheme();
    const { user, logout, loading } = useAuth();

    useEffect(() => {
        if (!loading && !user) router.replace('/login');
    }, [loading, user, router]);

    if (!user) return null;

    const handleDelete = () => {
        if (typeof window !== 'undefined' && window.confirm(t('settings.deleteAccount'))) {
            logout();
            router.push('/');
        }
    };

    return (
        <Layout showBack maxWidth="max-w-3xl">
            <Head>
                <title>{t('settings.title')} — Kenta</title>
            </Head>
            <h1 className="text-3xl font-extrabold mb-1">{t('settings.title')}</h1>
            <p className="text-[color:var(--color-ink-soft)] mb-6">
                {t('settings.subtitle')}
            </p>

            <div className="k-card p-6 md:p-8 flex flex-col gap-8">
                <Section title={t('settings.appearance')}>
                    <Row
                        title={t('settings.darkMode')}
                        desc={t('settings.darkModeDesc')}
                    >
                        <Toggle
                            checked={theme === 'dark'}
                            onChange={toggleTheme}
                            ariaLabel={t('settings.darkMode')}
                        />
                    </Row>
                    <Row
                        title={t('settings.changePassword')}
                        desc={t('settings.changePasswordDesc')}
                    >
                        <Button variant="outline" size="sm">
                            {t('settings.change')}
                        </Button>
                    </Row>
                </Section>

                <Section title={t('settings.content')}>
                    <Row
                        title={t('settings.language')}
                        desc={t('settings.languageDesc')}
                    >
                        <div className="flex items-center gap-2">
                            <Button
                                variant={locale === 'es' ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => setLocale('es')}
                            >
                                {t('settings.languages.es')}
                            </Button>
                            <Button
                                variant={locale === 'en' ? 'primary' : 'outline'}
                                size="sm"
                                onClick={() => setLocale('en')}
                            >
                                {t('settings.languages.en')}
                            </Button>
                        </div>
                    </Row>
                </Section>

                <Section title={t('settings.account')}>
                    <div className="pt-4 flex flex-col gap-2">
                        <Button variant="danger" size="lg" onClick={handleDelete}>
                            {t('settings.deleteAccount')}
                        </Button>
                        <p className="text-center text-xs text-[color:var(--color-ink-mute)]">
                            {t('settings.deleteAccountDesc')}
                        </p>
                    </div>
                </Section>
            </div>
        </Layout>
    );
}
