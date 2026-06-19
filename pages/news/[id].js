import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import {
    getNewsById,
    generateJustification,
    postReaction,
    deleteReaction,
    postView,
    postClick,
} from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { formatRelativeTime } from '../../lib/time';

export default function NewsDetailPage() {
    const router = useRouter();
    const { id } = router.query;
    const i18n = useI18n();
    const { t } = i18n;
    const { user, getUserId, isModerator } = useAuth();

    const [news, setNews] = useState(null);
    const [sources, setSources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sourcesLoading, setSourcesLoading] = useState(false);
    const [sourcesError, setSourcesError] = useState(null);
    const [reaction, setReaction] = useState(null);
    const [interactionError, setInteractionError] = useState(null);
    const mountTime = useRef(null);

    useEffect(() => {
        if (!id) return;
        let mounted = true;
        setLoading(true);
        setSourcesError(null);

        getNewsById(id)
            .then(async (n) => {
                if (!mounted) return;
                if (!n) {
                    setNews(null);
                    setLoading(false);
                    return;
                }
                setNews(n);
                let resolvedSources = n.sources || [];
                if (
                    resolvedSources.length === 0 &&
                    n.representativeNewsProcessedId
                ) {
                    setSourcesLoading(true);
                    try {
                        const just = await generateJustification({
                            predictionId: n.representativeNewsProcessedId,
                            includeContext: true,
                            regenerate: false,
                        });
                        resolvedSources = just?.sources || [];
                    } catch (err) {
                        if (mounted) setSourcesError(err?.message);
                    } finally {
                        if (mounted) setSourcesLoading(false);
                    }
                }
                if (mounted) {
                    setSources(resolvedSources);
                    setLoading(false);
                }
            })
            .catch(() => {
                if (mounted) {
                    setNews(null);
                    setLoading(false);
                }
            });

        return () => {
            mounted = false;
        };
    }, [id]);

    useEffect(() => {
        if (!id || !user) return;
        mountTime.current = Date.now();
        const newsId = id;
        const userId = getUserId();

        return () => {
            const sec = Math.max(1, Math.round((Date.now() - mountTime.current) / 1000));
            postView({ newsId, timeSpentSec: sec, userId }).catch(() => {});
        };
    }, [id, user, getUserId]);

    const handleRegenerateSources = async () => {
        if (!news?.representativeNewsProcessedId) return;
        setSourcesLoading(true);
        setSourcesError(null);
        try {
            const just = await generateJustification({
                predictionId: news.representativeNewsProcessedId,
                includeContext: true,
                regenerate: true,
            });
            setSources(just?.sources || []);
        } catch (err) {
            setSourcesError(err?.message);
        } finally {
            setSourcesLoading(false);
        }
    };

    const handleReaction = async (value) => {
        if (!user) {
            router.push('/login');
            return;
        }
        setInteractionError(null);
        const userId = getUserId();
        try {
            if (reaction === value) {
                await deleteReaction(news.newsId, userId);
                setReaction(null);
            } else {
                await postReaction({ newsId: news.newsId, reaction: value, userId });
                setReaction(value);
            }
        } catch (err) {
            setInteractionError(err?.message);
        }
    };

    const handleViewOriginal = async (e) => {
        if (user) {
            try {
                await postClick({ newsId: news.newsId, userId: getUserId() });
            } catch {
                /* noop */
            }
        }
    };

    if (loading) {
        return (
            <Layout showBack>
                <p className="text-[color:var(--color-ink-mute)]">{t('common.loading')}</p>
            </Layout>
        );
    }

    if (!news) {
        return (
            <Layout showBack>
                <p className="text-[color:var(--color-ink-mute)]">{t('detail.notFound')}</p>
            </Layout>
        );
    }

    const credBadge =
        news.credibility === 'fake'
            ? { tone: 'danger', label: `${t('badges.possibleFake')} · ${news.confidence}%` }
            : news.credibility === 'unreliable'
                ? { tone: 'warning', label: `${t('badges.unreliable')} · ${news.confidence}%` }
                : { tone: 'success', label: `${t('badges.trusted')} · ${news.confidence}%` };

    const sentBadge =
        news.sentiment === 'negative'
            ? { tone: 'danger', label: t('badges.negativeSentiment') }
            : news.sentiment === 'positive'
                ? { tone: 'success', label: t('badges.positiveSentiment') }
                : { tone: 'neutral', label: t('badges.neutralSentiment') };

    return (
        <Layout showBack>
            <Head>
                <title>{news.title}</title>
            </Head>

            <div className="flex items-center gap-2 text-xs text-[color:var(--color-ink-mute)] mb-3">
                <span className="font-semibold tracking-wide">{news.source}</span>
                <span>·</span>
                <span>{formatRelativeTime(news.time, i18n)}</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold mb-4 max-w-3xl">
                {news.title}
            </h1>

            <div className="flex flex-wrap gap-2 mb-6">
                <Badge tone={credBadge.tone} dot>{credBadge.label}</Badge>
                <Badge tone={sentBadge.tone}>{sentBadge.label}</Badge>
                {news.highRisk && (
                    <Badge tone="danger">{t('detail.highRisk')}</Badge>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 flex flex-col gap-4">
                    <section className="k-card p-5 md:p-6">
                        <h2 className="k-label mb-3">{t('detail.summaryTitle')}</h2>
                        <p className="text-[color:var(--color-ink-soft)] leading-relaxed">
                            {news.summary}
                        </p>
                    </section>

                    <div className="grid grid-cols-2 gap-3">
                        <Button
                            variant="outline"
                            size="lg"
                            disabled={!user}
                            className={reaction === 1 ? 'ring-2 ring-primary' : ''}
                            onClick={() => handleReaction(1)}
                        >
                            👍 {t('detail.useful')}
                        </Button>
                        <Button
                            variant="outline"
                            size="lg"
                            disabled={!user}
                            className={reaction === -1 ? 'ring-2 ring-primary' : ''}
                            onClick={() => handleReaction(-1)}
                        >
                            👎 {t('detail.notUseful')}
                        </Button>
                    </div>
                    {!user && (
                        <p className="text-xs text-[color:var(--color-ink-mute)]">
                            {t('detail.loginRequired')}
                        </p>
                    )}
                    {interactionError && (
                        <p className="text-danger text-sm">{interactionError}</p>
                    )}

                    <a
                        href={news.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                        onClick={handleViewOriginal}
                    >
                        <Button size="lg" className="w-full">
                            {t('detail.viewOriginal')} ↗
                        </Button>
                    </a>
                </div>

                <aside className="flex flex-col gap-4">
                    <section className="k-card p-5">
                        <h3 className="k-label mb-3">{t('detail.credibility')}</h3>
                        <dl className="flex flex-col gap-3 text-sm">
                            <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.fakeScore')}
                                </dt>
                                <dd className="font-semibold">
                                    {Math.round((news.fakeScore ?? 0) * 100)}%
                                </dd>
                            </div>
                            <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.sentiment')}
                                </dt>
                                <dd className="font-semibold capitalize">{news.sentiment}</dd>
                            </div>
                            <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.primarySource')}
                                </dt>
                                <dd className="font-semibold">{news.source}</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="k-card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="k-label">{t('detail.relatedTopics')}</h3>
                            {isModerator && news.representativeNewsProcessedId && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={sourcesLoading}
                                    onClick={handleRegenerateSources}
                                >
                                    {t('detail.regenerateSources')}
                                </Button>
                            )}
                        </div>
                        {sourcesLoading ? (
                            <p className="text-sm text-[color:var(--color-ink-mute)]">
                                {t('detail.sourcesLoading')}
                            </p>
                        ) : sourcesError ? (
                            <p className="text-sm text-[color:var(--color-ink-mute)]">
                                {t('detail.sourcesUnavailable')}
                            </p>
                        ) : sources.length === 0 ? (
                            <p className="text-sm text-[color:var(--color-ink-mute)]">
                                {t('detail.noSources')}
                            </p>
                        ) : (
                            <ul className="flex flex-col gap-3">
                                {sources.map((s, i) => (
                                    <li key={s.url || i}>
                                        <a
                                            href={s.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm font-semibold text-primary hover:underline block"
                                        >
                                            {s.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </aside>
            </div>
        </Layout>
    );
}
