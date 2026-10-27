import Link from 'next/link';
import clsx from 'clsx';
import Badge from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import { useAuth } from '../../context/AuthContext';
import { formatRelativeTime } from '../../lib/time';
import { trackNewsDetailClick } from '../../lib/trackNewsDetailClick';
import { getCredibilityBadge, getNewsDisplayTitle, getRiskTone, getSentimentBadge } from '../../lib/mappers/news';
import NewsImage from './NewsImage';

export default function NewsCard({ news, variant = 'list', featured = false }) {
    const i18n = useI18n();
    const { t } = i18n;
    const { user } = useAuth();
    const cred = getCredibilityBadge(news, t);
    const sent = getSentimentBadge(news, t);
    const displayTitle = getNewsDisplayTitle(news, t);
    const hidePostText = news.isSocialPost && news.contentWarning === 'strong_language';
    const grid = variant === 'grid';
    const hasImage = Boolean(news.imageUrl);
    const borderColor = {
        success: 'border-l-success border-t-success',
        warning: 'border-l-warning border-t-warning',
        danger: 'border-l-danger border-t-danger',
        primary: 'border-l-primary border-t-primary',
        muted: 'border-l-[color:var(--color-border)] border-t-[color:var(--color-border)]',
    }[getRiskTone(news)];

    return <Link href={{ pathname: '/news', query: { id: news.id } }} className={clsx('block h-full rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2', featured && 'md:col-span-2')} onClick={() => trackNewsDetailClick(news.newsId, user)}>
        <article className={clsx('k-card group h-full overflow-hidden transition hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-[0_16px_36px_rgba(24,24,47,.10)]', hasImage && (featured ? 'grid md:grid-cols-[1.08fr_.92fr]' : grid ? 'flex flex-col border-t-4' : 'grid border-l-4 sm:grid-cols-[13rem_1fr]'), !hasImage && 'border-l-4', borderColor)}>
            {hasImage && <div className={clsx('relative overflow-hidden bg-[color:var(--color-surface-soft)]', featured ? 'min-h-64 md:min-h-[22rem]' : grid ? '' : 'sm:min-h-full')}>
                <NewsImage news={news} className={clsx('h-full transition duration-500 group-hover:scale-[1.025]', !grid && !featured && 'sm:absolute sm:inset-0 sm:aspect-auto')} />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent" />
                <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">{news.source}</span>
            </div>}
            <div className={clsx('flex min-w-0 flex-col', featured ? 'justify-center p-6 md:p-8' : grid ? 'p-3 sm:p-5' : 'p-5')}>
                <div className="mb-3 flex flex-wrap items-center gap-2">
                    {news.isSocialPost && <Badge tone="primary">{t('detail.socialPost')}</Badge>}
                    {news.sourceAuthority && <Badge tone="primary">{t('badges.officialSource')}</Badge>}
                    {hidePostText && <Badge tone="warning">{t('detail.strongLanguage')}</Badge>}
                    <Badge tone={cred.tone} dot>{cred.label}</Badge>
                    {sent && <Badge tone={sent.tone}>{sent.label}</Badge>}
                    <span className="text-xs text-[color:var(--color-ink-mute)]">{formatRelativeTime(news.time, i18n)}</span>
                </div>
                <h2 className={clsx('font-black leading-[1.16] tracking-[-.02em] transition group-hover:text-primary', featured ? 'text-2xl md:text-3xl' : grid ? 'text-sm sm:text-lg' : 'text-lg md:text-xl')}>{displayTitle}</h2>
                {hidePostText ? <p className="mt-3 text-sm leading-relaxed text-[color:var(--color-ink-soft)]">{t('detail.postHiddenNotice')}</p> : news.leadText && <p className={clsx('mt-3 text-sm leading-relaxed text-[color:var(--color-ink-soft)]', featured ? 'line-clamp-4' : 'line-clamp-2')}>{news.leadText}</p>}
                <div className={clsx('mt-5 flex items-center justify-between gap-3', !featured && 'mt-auto pt-5')}>
                    {news.sourceAccount ? <span className="truncate text-xs font-semibold text-[color:var(--color-ink-mute)]">@{String(news.sourceAccount).replace(/^@/, '')}</span> : <span />}
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-primary">{t('home.readAnalysis')}<span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span></span>
                </div>
            </div>
        </article>
    </Link>;
}
