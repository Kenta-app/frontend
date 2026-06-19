import Link from 'next/link';
import clsx from 'clsx';
import Badge from '../ui/Badge';
import ConfidenceBar, { confidenceTone } from '../ui/ConfidenceBar';
import { useI18n } from '../../context/I18nContext';
import { formatRelativeTime } from '../../lib/time';

function credibilityBadge(credibility, confidence, t) {
    if (credibility === 'fake')
        return { tone: 'danger', label: `${t('badges.possibleFake')} · ${confidence}%` };
    if (credibility === 'unreliable')
        return { tone: 'warning', label: `${t('badges.unreliable')} · ${confidence}%` };
    return { tone: 'success', label: `${t('badges.trusted')} · ${confidence}%` };
}

function sentimentBadge(sentiment, t) {
    if (sentiment === 'negative')
        return { tone: 'danger', label: t('badges.negativeSentiment') };
    if (sentiment === 'positive')
        return { tone: 'success', label: t('badges.positiveSentiment') };
    return { tone: 'neutral', label: t('badges.neutralSentiment') };
}

export default function NewsCard({ news }) {
    const i18n = useI18n();
    const { t } = i18n;
    const cred = credibilityBadge(news.credibility, news.confidence, t);
    const sent = sentimentBadge(news.sentiment, t);
    const tone = confidenceTone(news.confidence);
    const borderColor = {
        success: 'border-l-success',
        warning: 'border-l-warning',
        danger: 'border-l-danger',
    }[tone];

    return (
        <article
            className={clsx(
                'k-card border-l-4 p-5 md:p-6 transition hover:shadow-md',
                borderColor
            )}
        >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[color:var(--color-ink-mute)] mb-2">
                <span className="font-semibold tracking-wide">{news.source}</span>
                <span>{formatRelativeTime(news.time, i18n)}</span>
                {news.sourceAccount && (
                    <span className="font-semibold tracking-wide text-[color:var(--color-ink-soft)]">
                        {news.sourceAccount}
                    </span>
                )}
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
                <Badge tone={cred.tone} dot>{cred.label}</Badge>
                <Badge tone={sent.tone}>{sent.label}</Badge>
            </div>

            <Link href={`/news/${news.id}`} className="block group">
                <h3 className="text-lg md:text-xl font-bold mb-2 group-hover:text-primary transition">
                    {news.title}
                </h3>
            </Link>

            <p className="text-sm text-[color:var(--color-ink-soft)] leading-relaxed mb-4">
                {news.summary}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                    href={`/news/${news.id}`}
                    className="text-sm font-semibold text-primary hover:underline"
                >
                    {t('home.viewOriginal')} →
                </Link>
                <ConfidenceBar value={news.confidence} label={t('home.confidence')} />
            </div>
        </article>
    );
}
