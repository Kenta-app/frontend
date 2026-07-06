// tarjeta de noticia en el feed del home
import Link from 'next/link';
import clsx from 'clsx';
import Badge from '../ui/Badge';
import { confidenceTone } from '../ui/ConfidenceBar';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { formatRelativeTime } from '../../lib/time';
import { trackNewsDetailClick } from '../../lib/trackNewsDetailClick';
import { getCredibilityBadge, getSentimentBadge } from '../../lib/mappers/news';

export default function NewsCard({ news }) {
    const i18n = useI18n();
    const { t } = i18n;
    const { user, getUserId } = useAuth();
    const cred = getCredibilityBadge(news, t);
    const sent = getSentimentBadge(news, t);
    // color del borde izquierdo según nivel de confianza
    const tone = confidenceTone(news.confidence);
    const borderColor = {
        success: 'border-l-success',
        warning: 'border-l-warning',
        danger: 'border-l-danger',
    }[tone];

    const handleOpenDetail = () => {
        if (user) trackNewsDetailClick(news.newsId ?? news.id, getUserId());
    };

    return (
        <article
            className={clsx(
                'k-card border-l-4 p-5 md:p-6 transition hover:shadow-md',
                borderColor
            )}
        >
            {/* meta: fuente y tiempo */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[color:var(--color-ink-mute)] mb-2">
                <span className="font-semibold tracking-wide">{news.source}</span>
                <span>{formatRelativeTime(news.time, i18n)}</span>
                {news.sourceAccount && (
                    <span className="font-semibold tracking-wide text-[color:var(--color-ink-soft)]">
                        {news.sourceAccount}
                    </span>
                )}
            </div>

            {/* tags de confiabilidad y sentimiento */}
            <div className="flex flex-wrap gap-2 mb-3">
                <Badge tone={cred.tone} dot>{cred.label}</Badge>
                <Badge tone={sent.tone}>{sent.label}</Badge>
            </div>

            <Link href={`/news/${news.id}`} className="block group" onClick={handleOpenDetail}>
                <h3 className="text-lg md:text-xl font-bold mb-2 group-hover:text-primary transition">
                    {news.title}
                </h3>
            </Link>

            <p className="text-sm text-[color:var(--color-ink-soft)] leading-relaxed mb-4">
                {news.summary}
            </p>

            <Link
                href={`/news/${news.id}`}
                className="text-sm font-semibold text-primary hover:underline"
                onClick={handleOpenDetail}
            >
                {t('home.viewOriginal')} →
            </Link>
        </article>
    );
}

