// página de detalle de noticia — ruta /news/[id]
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import NewsImage from '../../components/news/NewsImage';
import {
    getNewsById,
    addFavorite,
    removeFavorite,
    checkFavorite,
    postView,
    postClick,
    postRelatedSourceClick,
    postReaction,
    deleteReaction,
    getReaction,
    createClientEventId,
} from '../../services/api';
import { registerInteractionFinalizer } from '../../services/interactions';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { canTrackInteractions } from '../../lib/mappers/user';
import { formatRelativeTime } from '../../lib/time';
import {
    getCredibilityBadge,
    getEvidenceAssessmentBadge,
    getEvidenceSourceBadge,
    getNewsDisplayTitle,
    getSentimentBadge,
    getSentimentLabel,
} from '../../lib/mappers/news';

function reactionStorageKey(userId, newsId) {
    return `kenta:reaction:${userId}:${newsId}`;
}

function readStoredReaction(userId, newsId) {
    try {
        const raw = window.localStorage.getItem(reactionStorageKey(userId, newsId));
        const value = Number(raw);
        return value === 1 || value === -1 ? value : null;
    } catch {
        return null;
    }
}

function writeStoredReaction(userId, newsId, value) {
    try {
        const key = reactionStorageKey(userId, newsId);
        if (value === 1 || value === -1) window.localStorage.setItem(key, String(value));
        else window.localStorage.removeItem(key);
    } catch {
        /* noop */
    }
}

export default function NewsDetailPage() {
    const router = useRouter();
    const { id } = router.query;
    const i18n = useI18n();
    const { t } = i18n;
    const { user, getUserId } = useAuth();

    // estado local de la noticia, fuentes gemini e interacciones
    const [news, setNews] = useState(null);
    const [loadError, setLoadError] = useState(false);
    const [sources, setSources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFavorite, setIsFavorite] = useState(false);
    const [favoriteLoading, setFavoriteLoading] = useState(false);
    const [favoriteError, setFavoriteError] = useState(null);
    const [reaction, setReaction] = useState(null);
    const [reactionLoading, setReactionLoading] = useState(false);
    const [showSensitivePost, setShowSensitivePost] = useState(false);
    const trackInteractions = canTrackInteractions(user);

    // carga noticia y fuentes persistidas (sin generar en cada visita)
    useEffect(() => {
        if (!id) return;
        let mounted = true;
        setLoading(true);
        setLoadError(false);
        setShowSensitivePost(false);

        getNewsById(id)
            .then((n) => {
                if (!mounted) return;
                if (!n) {
                    setNews(null);
                    setLoading(false);
                    return;
                }
                setNews(n);
                if (mounted) {
                    setSources(n.sources || []);
                    setLoading(false);
                }
            })
            .catch((error) => {
                if (mounted) {
                    setNews(null);
                    setLoadError(error?.status !== 404);
                    setLoading(false);
                }
            });

        return () => {
            mounted = false;
        };
    }, [id]);

    // consulta si la noticia ya está guardada
    useEffect(() => {
        const newsId = news?.newsId ?? id;
        if (!newsId || !user) {
            setIsFavorite(false);
            return;
        }
        let mounted = true;
        checkFavorite(newsId, getUserId())
            .then((fav) => {
                if (mounted) setIsFavorite(fav);
            })
            .catch(() => {
                if (mounted) setIsFavorite(false);
            });
        return () => {
            mounted = false;
        };
    }, [id, news?.newsId, user, getUserId]);

    // restaura la reacción persistida (GET + fallback local)
    useEffect(() => {
        const newsId = news?.newsId ?? id;
        if (!newsId || !trackInteractions) {
            setReaction(null);
            return;
        }
        const userId = getUserId();
        let mounted = true;

        getReaction(newsId, userId)
            .then((value) => {
                if (!mounted) return;
                if (value === 1 || value === -1) {
                    setReaction(value);
                    writeStoredReaction(userId, newsId, value);
                    return;
                }
                setReaction(readStoredReaction(userId, newsId));
            })
            .catch(() => {
                if (mounted) setReaction(readStoredReaction(userId, newsId));
            });

        return () => {
            mounted = false;
        };
    }, [id, news?.newsId, trackInteractions, getUserId]);

    // registra tiempo de lectura al ocultar o salir del detalle
    useEffect(() => {
        if (!news?.newsId || !trackInteractions) return;
        const newsId = Number(news.newsId);
        const userId = getUserId();
        const eventId = createClientEventId('view');
        let activeStartedAt = document.visibilityState === 'visible' ? Date.now() : null;
        let activeTimeMs = 0;
        let lastSentSec = 0;
        let finalized = false;

        const pauseTimer = () => {
            if (activeStartedAt == null) return;
            activeTimeMs += Date.now() - activeStartedAt;
            activeStartedAt = null;
        };

        const resumeTimer = () => {
            if (activeStartedAt == null) activeStartedAt = Date.now();
        };

        const sendView = () => {
            if (activeStartedAt != null) {
                activeTimeMs += Date.now() - activeStartedAt;
                activeStartedAt = Date.now();
            }
            const sec = Math.max(0, Math.round(activeTimeMs / 1000));
            if (sec < 1 || sec <= lastSentSec) return;
            lastSentSec = sec;
            postView({ newsId, timeSpentSec: sec, eventId, userId });
        };

        const onVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                pauseTimer();
                sendView();
                return;
            }
            resumeTimer();
        };

        const onPageHide = () => {
            pauseTimer();
            sendView();
        };

        const finalizeView = () => {
            if (finalized) return;
            pauseTimer();
            sendView();
            finalized = true;
            activeStartedAt = null;
        };

        const unregisterFinalizer = registerInteractionFinalizer(finalizeView);

        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', onPageHide);

        return () => {
            unregisterFinalizer();
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', onPageHide);
            finalizeView();
        };
    }, [news?.newsId, trackInteractions, getUserId]);

    // guardar / quitar de favoritos
    const handleToggleFavorite = async () => {
        if (!user) {
            router.push('/login');
            return;
        }
        const newsId = Number(news?.newsId ?? id);
        if (!Number.isFinite(newsId)) return;

        setFavoriteError(null);
        setFavoriteLoading(true);
        const userId = getUserId();
        try {
            if (isFavorite) {
                await removeFavorite(newsId, userId);
                setIsFavorite(false);
            } else {
                await addFavorite(newsId, userId);
                setIsFavorite(true);
            }
        } catch (err) {
            if (err?.status === 409) {
                setIsFavorite(true);
                return;
            }
            setFavoriteError(err?.message);
        } finally {
            setFavoriteLoading(false);
        }
    };

    // click en enlace original — métrica de interacción
    const handleViewOriginal = async () => {
        if (!trackInteractions || news?.newsId == null) return;
        try {
            await postClick({ newsId: Number(news.newsId), userId: getUserId() });
        } catch {
            /* noop */
        }
    };

    const handleReaction = async (next) => {
        if (!user) {
            router.push('/login');
            return;
        }
        if (!trackInteractions || news?.newsId == null) return;
        setReactionLoading(true);
        const newsId = Number(news.newsId);
        const userId = getUserId();
        try {
            if (reaction === next) {
                await deleteReaction(newsId, userId);
                setReaction(null);
                writeStoredReaction(userId, newsId, null);
            } else {
                await postReaction({ newsId, reaction: next, userId });
                setReaction(next);
                writeStoredReaction(userId, newsId, next);
            }
        } catch {
            /* noop */
        } finally {
            setReactionLoading(false);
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
                <p className="text-[color:var(--color-ink-mute)]" role={loadError ? 'alert' : undefined}>
                    {loadError ? t('detail.loadError') : t('detail.notFound')}
                </p>
            </Layout>
        );
    }

    // badges de confiabilidad y sentimiento (sin porcentajes)
    const credBadge = getCredibilityBadge(news, t);
    const sentBadge = getSentimentBadge(news, t);
    const evidenceBadge = getEvidenceAssessmentBadge(news.evidenceAssessment, t);
    const displayTitle = getNewsDisplayTitle(news, t);
    const hidePostText = news.isSocialPost && news.contentWarning === 'strong_language' && !showSensitivePost;
    const lowRiskThresholdPercent = Number.isFinite(Number(news.riskThresholds?.low))
        ? Math.round(Number(news.riskThresholds.low) * 100)
        : null;
    const highRiskThresholdPercent = Number.isFinite(Number(news.riskThresholds?.high))
        ? Math.round(Number(news.riskThresholds.high) * 100)
        : null;

    return (
        <Layout showBack>
            <Head>
                <title>{displayTitle}</title>
            </Head>

            <article className={`k-card mb-6 overflow-hidden ${news.imageUrl ? 'grid md:grid-cols-[1.08fr_.92fr]' : ''}`}>
                {news.imageUrl && <div className="relative min-h-64 overflow-hidden border-b border-[color:var(--color-border)] bg-[color:var(--color-surface-soft)] md:min-h-[24rem] md:border-b-0 md:border-r">
                    <NewsImage news={news} className="h-full md:absolute md:inset-0 md:aspect-auto" />
                    <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent" />
                    <div className="absolute bottom-4 left-4 flex items-center gap-2 text-xs font-bold text-white">
                        <span className="rounded-full bg-black/50 px-3 py-1.5 backdrop-blur-md">{news.source}</span>
                        {news.sourceAccount && <span className="rounded-full bg-black/50 px-3 py-1.5 backdrop-blur-md">@{String(news.sourceAccount).replace(/^@/, '')}</span>}
                    </div>
                </div>}
                <div className="flex flex-col justify-center p-6 md:p-8">
                    <p className="mb-4 text-xs font-bold uppercase tracking-[.14em] text-primary">{t('detail.analysisLabel')}</p>
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        {news.isSocialPost && <Badge tone="primary">{t('detail.socialPost')}</Badge>}
                        {news.sourceAuthority && <Badge tone="primary">{t('badges.officialSource')}</Badge>}
                        {news.isSocialPost && news.contentWarning === 'strong_language' && <Badge tone="warning">{t('detail.strongLanguage')}</Badge>}
                        <Badge tone={credBadge.tone} dot>{credBadge.label}</Badge>
                        {sentBadge && <Badge tone={sentBadge.tone}>{sentBadge.label}</Badge>}
                        {news.highRisk && <Badge tone="danger">{t('detail.highRisk')}</Badge>}
                    </div>
                    <h1 className="text-2xl font-black leading-[1.12] tracking-[-.025em] md:text-3xl lg:text-4xl">{displayTitle}</h1>
                    <div className="mt-5 flex items-center gap-2 text-xs text-[color:var(--color-ink-mute)]">
                        <span>{formatRelativeTime(news.time, i18n)}</span><span aria-hidden="true">·</span><span>{t('detail.contextReady')}</span>
                    </div>
                </div>
            </article>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* columna principal: resumen, reacciones y enlace original */}
                <div className="lg:col-span-2 flex flex-col gap-4">
                    {news.isSocialPost && news.displayText && (
                        <section className="k-card p-5 md:p-6">
                            <h2 className="k-label mb-3">{t('detail.socialPostText')}</h2>
                            {hidePostText ? <div className="rounded-xl bg-[color:var(--color-surface-soft)] p-4">
                                <p className="text-sm text-[color:var(--color-ink-soft)]">{t('detail.postHiddenNotice')}</p>
                                <button type="button" className="mt-3 text-sm font-bold text-primary underline underline-offset-2" onClick={() => setShowSensitivePost(true)}>{t('detail.showPostText')}</button>
                            </div> : <p className="text-[color:var(--color-ink-soft)] leading-relaxed whitespace-pre-wrap break-words">{news.displayText}</p>}
                            {news.externalLinks?.length > 0 && (
                                <div className="mt-4 border-t border-[color:var(--color-border)] pt-4">
                                    <h3 className="mb-2 text-xs font-bold uppercase tracking-[.14em] text-[color:var(--color-ink-mute)]">{t('detail.detectedLinks')}</h3>
                                    <ul className="flex flex-col gap-2">
                                        {news.externalLinks.map((url) => (
                                            <li key={url}>
                                                <a className="break-all text-sm font-semibold text-primary hover:underline" href={url} target="_blank" rel="noopener noreferrer">
                                                    {url}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </section>
                    )}
                    {news.isSocialPost && news.socialContext?.references?.some((reference) => reference.status === 'available') && (
                        <section className="k-card p-5 md:p-6">
                            <h2 className="k-label mb-2">{t('detail.socialContextTitle')}</h2>
                            <p className="mb-4 text-sm text-[color:var(--color-ink-mute)]">{t('detail.socialContextHint')}</p>
                            <ul className="flex flex-col gap-3">
                                {news.socialContext.references.filter((reference) => reference.status === 'available').map((reference) => (
                                    <li key={`${reference.type}-${reference.id}`} className="rounded-xl bg-[color:var(--color-surface-soft)] p-4">
                                        <p className="mb-1 text-xs font-bold text-primary">
                                            {t(`detail.socialReference.${reference.type}`)}{reference.account ? ` · @${reference.account}` : ''}
                                        </p>
                                        <p className="text-sm leading-relaxed text-[color:var(--color-ink-soft)]">{reference.text}</p>
                                        {reference.url && <a href={reference.url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs font-bold text-primary hover:underline">{t('detail.viewContextPost')}</a>}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    {news.summary && !hidePostText && (
                        <section className="k-card p-5 md:p-6">
                            <h2 className="k-label mb-3">{news.isSocialPost ? t('detail.contextSummary') : t('detail.summaryTitle')}</h2>
                            <p className="text-[color:var(--color-ink-soft)] leading-relaxed whitespace-pre-wrap break-words">
                                {news.summary}
                            </p>
                        </section>
                    )}

                    <section className="k-card flex flex-col items-center gap-3 p-4 sm:flex-row sm:justify-between sm:gap-5 sm:px-5">
                        <div className="shrink-0 text-center sm:text-left">
                        <p className="text-sm font-bold text-[color:var(--color-ink)]">
                            {t('detail.wasUseful')}
                        </p>
                        <p className="mt-0.5 text-xs text-[color:var(--color-ink-mute)]">{t('detail.feedbackHint')}</p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-2">
                        <Button
                            variant={reaction === 1 ? 'reactionPositiveSelected' : 'reactionPositive'}
                            size="md"
                            className="min-w-[8.5rem]"
                            aria-pressed={reaction === 1}
                            disabled={reactionLoading || (user && !trackInteractions)}
                            onClick={() => handleReaction(1)}
                        >
                            <span className="grid h-7 w-7 place-items-center rounded-full bg-current/10" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M7 10v11H3V10h4Zm0 9h11.1a2 2 0 0 0 1.9-1.4l1.7-6A2 2 0 0 0 19.8 9H15l.7-3.2A2.3 2.3 0 0 0 11.3 4L7 10Z" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            </span>
                            <span>{t('detail.useful')}</span>
                        </Button>
                        <Button
                            variant={reaction === -1 ? 'reactionNegativeSelected' : 'reactionNegative'}
                            size="md"
                            className="min-w-[8.5rem]"
                            aria-pressed={reaction === -1}
                            disabled={reactionLoading || (user && !trackInteractions)}
                            onClick={() => handleReaction(-1)}
                        >
                            <span className="grid h-7 w-7 place-items-center rounded-full bg-current/10" aria-hidden="true">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M7 14V3H3v11h4Zm0-9h11.1A2 2 0 0 1 20 6.4l1.7 6a2 2 0 0 1-1.9 2.6H15l.7 3.2a2.3 2.3 0 0 1-4.4 1.8L7 14Z" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            </span>
                            <span>{t('detail.notUseful')}</span>
                        </Button>
                        </div>
                    </section>
                    {!user && (
                        <p className="text-xs text-[color:var(--color-ink-mute)]">
                            {t('detail.loginRequired')}
                        </p>
                    )}

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[.9fr_1.1fr]">
                        <Button
                            variant={isFavorite ? 'saved' : 'secondary'}
                            size="lg"
                            disabled={!user || favoriteLoading}
                            className="w-full"
                            onClick={handleToggleFavorite}
                        >
                            <svg viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            {favoriteLoading ? t('common.loading') : isFavorite ? t('detail.saved') : t('detail.save')}
                        </Button>

                        <a
                            href={news.originalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                            onClick={handleViewOriginal}
                        >
                            <Button size="lg" className="w-full">
                                {t('detail.viewOriginal')}
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            </Button>
                        </a>
                    </div>
                    {!user && (
                        <p className="text-xs text-[color:var(--color-ink-mute)]">
                            {t('detail.loginToSave')}
                        </p>
                    )}
                    {favoriteError && (
                        <p className="text-danger text-sm">{favoriteError}</p>
                    )}

                </div>

                {/* sidebar: métricas y fuentes relacionadas */}
                <aside className="flex flex-col gap-4">
                    {/* panel de credibilidad de la fuente */}
                    <section className="k-card p-5">
                        <h3 className="k-label mb-3">{t('detail.contentAssessment')}</h3>
                        <dl className="flex flex-col gap-3 text-sm">
                            <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.fakeScore')}
                                </dt>
                                <dd className="font-semibold">
                                    {news.fakeScorePercent == null ? t('detail.notAssessed') : `${news.fakeScorePercent}%`}
                                </dd>
                                {news.fakeScorePercent != null && <p className="mt-1 text-xs leading-relaxed text-[color:var(--color-ink-mute)]">{t('detail.riskExplanation')}</p>}
                                {news.fakeScorePercent != null && <details className="mt-3 rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-surface-soft)] p-3">
                                    <summary className="cursor-pointer text-xs font-bold text-primary">{t('detail.riskMethodTitle')}</summary>
                                    <div className="mt-2 space-y-2 text-xs leading-relaxed text-[color:var(--color-ink-soft)]">
                                        <p>{t('detail.riskMethodExplanation')}</p>
                                        {lowRiskThresholdPercent != null && highRiskThresholdPercent != null && <ul className="list-disc space-y-1 pl-4">
                                            <li>{t('detail.riskThresholdLow', { low: lowRiskThresholdPercent })}</li>
                                            <li>{t('detail.riskThresholdIndeterminate', { low: lowRiskThresholdPercent, high: highRiskThresholdPercent })}</li>
                                            <li>{t('detail.riskThresholdHigh', { high: highRiskThresholdPercent })}</li>
                                        </ul>}
                                        <p>{t('detail.riskMethodLimitation')}</p>
                                    </div>
                                </details>}
                            </div>
                            {news.sentimentLabel && <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.sentiment')}
                                </dt>
                                <dd className="font-semibold">
                                    {getSentimentLabel(news, t)}
                                </dd>
                            </div>}
                            <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.primarySource')}
                                </dt>
                                <dd className="font-semibold">{news.source}</dd>
                            </div>
                        </dl>
                    </section>

                    {news.sourceAuthority && <section className="k-card border-primary/25 p-5">
                        <div className="mb-2 flex items-center gap-2">
                            <Badge tone="primary">{t('badges.officialSource')}</Badge>
                            <h3 className="text-sm font-extrabold">{t('detail.officialSourceLabel')}</h3>
                        </div>
                        <p className="text-sm leading-relaxed text-[color:var(--color-ink-soft)]">{t('detail.officialSourceDisclaimer')}</p>
                        <p className="mt-2 text-xs text-[color:var(--color-ink-mute)]">{t('detail.authorityScope')}: {t('detail.officialSourceScope')}</p>
                    </section>}

                    {/* fuentes relacionadas generadas con Gemini y guardadas en backend */}
                    <section className="k-card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="k-label">{t('detail.relatedTopics')}</h3>
                        </div>
                        {news.evidenceAssessment && <div className="mb-4 rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-surface-soft)] p-3">
                            <Badge tone={evidenceBadge.tone}>{evidenceBadge.label}</Badge>
                            <p className="mt-2 text-xs leading-relaxed text-[color:var(--color-ink-soft)]">{t(`detail.evidenceExplanation.${evidenceBadge.status}`)}</p>
                            <p className="mt-2 text-[11px] text-[color:var(--color-ink-mute)]">
                                {t('detail.distinctPublisherEvidenceCount', { count: news.evidenceAssessment.distinctPublisherSources || 0 })}
                            </p>
                            {(news.evidenceAssessment.primaryContextSources || 0) > 0 && <p className="mt-1 text-[11px] text-[color:var(--color-ink-mute)]">
                                {t('detail.primaryContextEvidenceCount', { count: news.evidenceAssessment.primaryContextSources })}
                            </p>}
                        </div>}
                        {sources.length === 0 ? (
                            <p className="text-sm text-[color:var(--color-ink-mute)]">
                                {t('detail.noSources')}
                            </p>
                        ) : (
                            <ul className="flex flex-col gap-3">
                                {sources.map((s, i) => {
                                    const sourceEvidenceBadge = getEvidenceSourceBadge(s, t);
                                    return <li key={s.url || i}>
                                        <div className="mb-1 flex flex-wrap items-center gap-2">
                                            {s.source && <p className="text-[11px] font-bold uppercase tracking-[.12em] text-[color:var(--color-ink-mute)]">{s.source}</p>}
                                            <Badge tone={sourceEvidenceBadge.tone}>{sourceEvidenceBadge.label}</Badge>
                                        </div>
                                        <a
                                            href={s.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-sm font-semibold text-primary hover:underline block"
                                            onClick={() => {
                                                if (trackInteractions) {
                                                    postRelatedSourceClick({
                                                        newsId: Number(news.newsId),
                                                        targetUrl: s.url,
                                                        sourceName: s.source,
                                                        userId: getUserId(),
                                                    });
                                                }
                                            }}
                                        >
                                            {s.title}
                                        </a>
                                        {s.excerpt && (
                                            <p className="mt-1 text-xs leading-relaxed text-[color:var(--color-ink-mute)]">
                                                {s.excerpt}
                                            </p>
                                        )}
                                    </li>;
                                })}
                            </ul>
                        )}
                    </section>
                </aside>
            </div>
        </Layout>
    );
}

