import { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import clsx from 'clsx';
import Layout from '../../components/layout/Layout';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import CommentList from '../../components/news/CommentList';
import CommentForm from '../../components/news/CommentForm';
import { getNewsById, getComments, addComment } from '../../services/api';
import { useI18n } from '../../context/I18nContext';
import { formatRelativeTime } from '../../lib/time';

function tagBadgeTone(tag) {
    if (['electoralControversy', 'disinformation'].includes(tag)) return 'success';
    return 'neutral';
}

export default function NewsDetailPage() {
    const router = useRouter();
    const { id } = router.query;
    const i18n = useI18n();
    const { t } = i18n;

    const [news, setNews] = useState(null);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!id) return;
        let mounted = true;
        setLoading(true);
        Promise.all([getNewsById(id), getComments(id)]).then(([n, c]) => {
            if (mounted) {
                setNews(n);
                setComments(c);
                setLoading(false);
            }
        });
        return () => {
            mounted = false;
        };
    }, [id]);

    const handleAddComment = async (body) => {
        const c = await addComment(id, body);
        setComments((prev) => [c, ...prev]);
    };

    if (loading || !news) {
        return (
            <Layout showBack>
                <p className="text-[color:var(--color-ink-mute)]">{t('common.loading')}</p>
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
                <span>·</span>
                <span className="font-semibold">{news.sourceAccount}</span>
            </div>

            <h1 className="text-2xl md:text-3xl font-extrabold mb-4 max-w-3xl">
                {news.title}
            </h1>

            <div className="flex flex-wrap gap-2 mb-6">
                <Badge tone={credBadge.tone} dot>{credBadge.label}</Badge>
                <Badge tone={sentBadge.tone}>{sentBadge.label}</Badge>
                {news.tags?.map((tag) => (
                    <Badge key={tag} tone={tagBadgeTone(tag)}>
                        {t(`badges.${tag}`)}
                    </Badge>
                ))}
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
                        <Button variant="outline" size="lg">👍 {t('detail.useful')}</Button>
                        <Button variant="outline" size="lg">👎 {t('detail.notUseful')}</Button>
                    </div>

                    <a
                        href={news.originalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                    >
                        <Button size="lg" className="w-full">
                            {t('detail.viewOriginal')} ↗
                        </Button>
                    </a>

                    <section className="mt-4">
                        <h2 className="k-label mb-3">
                            {t('detail.commentsTitle', { count: comments.length })}
                        </h2>
                        <div className="flex flex-col gap-4">
                            <CommentForm onSubmit={handleAddComment} />
                            <CommentList comments={comments} />
                        </div>
                    </section>
                </div>

                <aside className="flex flex-col gap-4">
                    <section className="k-card p-5">
                        <h3 className="k-label mb-3">{t('detail.credibility')}</h3>
                        <dl className="flex flex-col gap-3 text-sm">
                            <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.primarySource')}
                                </dt>
                                <dd className="font-semibold">{news.sourceInfo.primary}</dd>
                            </div>
                            <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.user')}
                                </dt>
                                <dd className="font-semibold">{news.sourceInfo.user}</dd>
                            </div>
                            <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.verification')}
                                </dt>
                                <dd>
                                    <Badge tone={news.sourceInfo.verified ? 'success' : 'warning'}>
                                        {news.sourceInfo.verified ? `✓ ${t('detail.verified')}` : '—'}
                                    </Badge>
                                </dd>
                            </div>
                            <div>
                                <dt className="text-[color:var(--color-ink-mute)] text-xs">
                                    {t('detail.history')}
                                </dt>
                                <dd className="font-semibold">
                                    {t('detail.trustedPosts', {
                                        pct: news.sourceInfo.trustPct,
                                        count: news.sourceInfo.postsCount,
                                    })}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <section className="k-card p-5">
                        <h3 className="k-label mb-3">{t('detail.relatedTopics')}</h3>
                        <div className="flex flex-wrap gap-2">
                            {news.relatedTopics.map((topic) => (
                                <Badge key={topic} tone="warning">
                                    {t(`badges.${topic}`)}
                                </Badge>
                            ))}
                        </div>
                    </section>
                </aside>
            </div>
        </Layout>
    );
}
