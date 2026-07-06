// transforma respuestas del backend al formato que usa la ui
import { publishedAtToRelative } from '../time';

// convierte score decimal (0–1) a porcentaje entero
export function toPercent(score) {
    const n = Number(score);
    if (Number.isNaN(n)) return 0;
    return Math.round(Math.min(1, Math.max(0, n)) * 100);
}

// clasifica confiabilidad según fakeScore y highRisk
export function mapCredibility(fakeScore, highRisk) {
    const score = Number(fakeScore) || 0;
    if (highRisk || score >= 0.7) return 'fake';
    if (score >= 0.4) return 'unreliable';
    return 'trusted';
}

// confianza inversa al fakeScore — usada para borde del card
export function mapConfidence(fakeScore) {
    return toPercent(1 - (Number(fakeScore) || 0));
}

// badge de confiabilidad para tags (sin porcentaje)
export function getCredibilityBadge(news, t) {
    if (news.credibility === 'fake') {
        return { tone: 'danger', label: t('badges.possibleFake') };
    }
    if (news.credibility === 'unreliable') {
        return { tone: 'warning', label: t('badges.unreliable') };
    }
    return { tone: 'success', label: t('badges.trusted') };
}

// badge de sentimiento — agree / disagree / discuss (sin porcentaje)
export function getSentimentBadge(news, t) {
    const label = news.sentimentLabel || news.sentiment || 'discuss';

    switch (label) {
        case 'agree':
            return { tone: 'success', label: t('badges.agree') };
        case 'disagree':
            return { tone: 'danger', label: t('badges.disagree') };
        case 'discuss':
            return { tone: 'warning', label: t('badges.discuss') };
        case 'negative':
            return { tone: 'danger', label: t('badges.negativeSentiment') };
        case 'positive':
            return { tone: 'success', label: t('badges.positiveSentiment') };
        case 'neutral':
        default:
            return { tone: 'neutral', label: t('badges.neutralSentiment') };
    }
}

// etiqueta traducida de sentimiento para el sidebar del detalle
export function getSentimentLabel(news, t) {
    const key = news.sentimentLabel || news.sentiment || 'discuss';
    const translated = t(`badges.${key}`);
    return translated !== `badges.${key}` ? translated : key;
}

// mapeo principal: publishedNews del api → objeto de la ui
export function mapNewsItem(item) {
    const fakeScore = Number(item.fakeScore) || 0;
    const sentimentLabel = item.sentimentLabel || 'discuss';
    return {
        id: String(item.newsId),
        newsId: item.newsId,
        representativeNewsProcessedId: item.representativeNewsProcessedId,
        sourceId: item.sourceId,
        source: item.sourceName || (item.sourceId != null ? `Fuente #${item.sourceId}` : '—'),
        title: item.title,
        summary: item.summary,
        originalUrl: item.originalUrl,
        credibility: mapCredibility(fakeScore, item.highRisk),
        confidence: mapConfidence(fakeScore),
        fakeScorePercent: toPercent(fakeScore),
        sentimentLabel,
        sentiment: sentimentLabel,
        sentimentScore: item.sentimentScore != null ? Number(item.sentimentScore) : null,
        sentimentScorePercent: toPercent(item.sentimentScore),
        fakeScore,
        highRisk: item.highRisk ?? false,
        publishedAt: item.publishedAt,
        time: publishedAtToRelative(item.publishedAt),
        sources: item.justificationSources || item.sources || [],
    };
}

// filtros de búsqueda del home (título, fuente, tiempo — en cliente)
export function matchesTimeRange(publishedAt, timeRange) {
    if (!timeRange || timeRange === 'all' || !publishedAt) return true;
    const then = new Date(publishedAt);
    const now = new Date();
    const diffMs = now - then;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    switch (timeRange) {
        case 'today':
            return (
                then.getFullYear() === now.getFullYear() &&
                then.getMonth() === now.getMonth() &&
                then.getDate() === now.getDate()
            );
        case 'week':
            return diffDays <= 7;
        case 'month':
            return diffDays <= 30;
        default:
            return true;
    }
}

// quita tildes y pasa a minúsculas para búsqueda insensible a acentos
export function normalizeForSearch(str) {
    if (!str) return '';
    return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

export function searchNewsItems(items, { title = '', sourceId = '', timeRange = 'all' } = {}) {
    const titleQ = normalizeForSearch(title.trim());
    const sid = sourceId ? Number(sourceId) : null;

    return items.filter((n) => {
        if (titleQ && !normalizeForSearch(n.title).includes(titleQ)) return false;
        if (sid != null && n.sourceId !== sid) return false;
        if (!matchesTimeRange(n.publishedAt, timeRange)) return false;
        return true;
    });
}

// filtros del home aplicados en cliente (el api no filtra por fake/sentiment)
export function filterNewsItems(items, filter) {
    if (!filter || filter === 'all') return items;
    return items.filter((n) => {
        switch (filter) {
            case 'fake':
                return n.highRisk || n.fakeScore >= 0.7;
            case 'unreliable':
                return n.fakeScore >= 0.4 && !n.highRisk && n.fakeScore < 0.7;
            case 'verified':
                return n.fakeScore < 0.4 && !n.highRisk;
            case 'negative':
                return n.sentimentLabel === 'disagree' || n.sentiment === 'disagree';
            case 'today': {
                if (!n.publishedAt) return false;
                const d = new Date(n.publishedAt);
                const now = new Date();
                return (
                    d.getFullYear() === now.getFullYear() &&
                    d.getMonth() === now.getMonth() &&
                    d.getDate() === now.getDate()
                );
            }
            default:
                return true;
        }
    });
}

