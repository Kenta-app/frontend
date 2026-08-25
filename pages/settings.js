import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import Layout from '../components/layout/Layout';
import Button from '../components/ui/Button';
import Toggle from '../components/ui/Toggle';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../context/I18nContext';
import { useTheme } from '../context/ThemeContext';

function Section({ title, desc, icon, children }) {
    return (
        <section className="k-card overflow-hidden">
            <div className="flex items-center gap-3 border-b border-[color:var(--color-border)] bg-[color:var(--color-surface-soft)]/40 px-5 py-4 md:px-6">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary dark:bg-primary-700/20">{icon}</span>
                <div><h2 className="font-extrabold">{title}</h2>{desc && <p className="mt-0.5 text-xs text-[color:var(--color-ink-mute)]">{desc}</p>}</div>
            </div>
            <div className="flex flex-col divide-y divide-[color:var(--color-border)] px-5 md:px-6">
                {children}
            </div>
        </section>
    );
}

function Row({ title, desc, children }) {
    return (
        <div className="flex items-center justify-between gap-5 py-5">
            <div className="min-w-0">
                <p className="text-sm font-bold">{title}</p>
                {desc && (
                    <p className="mt-1 text-xs leading-relaxed text-[color:var(--color-ink-soft)]">{desc}</p>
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
        <Layout maxWidth="max-w-4xl">
            <Head>
                <title>{t('settings.title')} — Kenta</title>
            </Head>
            <p className="mb-2 text-xs font-bold uppercase tracking-[.14em] text-primary">{t('profile.account')}</p>
            <h1 className="mb-6 text-3xl font-black tracking-[-.03em]">{t('settings.title')}</h1>

            <div className="flex flex-col gap-5">
                <Section title={t('settings.appearance')} desc={t('settings.appearanceDesc')} icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M12 3a9 9 0 1 0 9 9c0-1-.8-1.5-1.7-1.2l-1.1.4a2 2 0 0 1-2.5-2.5l.4-1.1C16.5 6.2 15.5 3 12 3Z" strokeLinecap="round" strokeLinejoin="round"/><circle cx="7.5" cy="11" r=".6" fill="currentColor"/><circle cx="10" cy="7" r=".6" fill="currentColor"/></svg>}>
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

                <Section title={t('settings.content')} desc={t('settings.contentDesc')} icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3Z" strokeLinecap="round"/></svg>}>
                    <Row
                        title={t('settings.language')}
                        desc={t('settings.languageDesc')}
                    >
                        <div className="flex items-center gap-2">
                            <Button
                                variant={locale === 'es' ? 'secondary' : 'ghost'}
                                size="sm"
                                onClick={() => setLocale('es')}
                            >
                                {t('settings.languages.es')}
                            </Button>
                            <Button
                                variant={locale === 'en' ? 'secondary' : 'ghost'}
                                size="sm"
                                onClick={() => setLocale('en')}
                            >
                                {t('settings.languages.en')}
                            </Button>
                        </div>
                    </Row>
                </Section>

                <section className="rounded-2xl border border-red-200/80 bg-red-50/45 p-5 dark:border-red-900 dark:bg-red-950/15 md:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-red-100 text-danger dark:bg-red-950/50"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M12 9v4m0 4h.01M10.3 4.4 2.5 18a1.3 1.3 0 0 0 1.1 2h16.8a1.3 1.3 0 0 0 1.1-2L13.7 4.4a2 2 0 0 0-3.4 0Z" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
                            <div><h2 className="text-sm font-extrabold text-[color:var(--color-ink)]">{t('settings.dangerZone')}</h2><p className="mt-1 max-w-xl text-xs leading-relaxed text-[color:var(--color-ink-soft)]">{t('settings.deleteAccountDesc')}</p></div>
                        </div>
                        <Button variant="dangerOutline" size="sm" className="shrink-0" onClick={handleDelete}>
                            {t('settings.deleteAccountShort')}
                        </Button>
                    </div>
                </section>
            </div>
        </Layout>
    );
}
