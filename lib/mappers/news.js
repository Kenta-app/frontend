import { publishedAtToRelative } from '../time';

export function mapCredibility(fakeScore, highRisk) {
    if (highRisk || fakeScore >= 0.7) return 'fake';
    if (fakeScore >= 0.4) return 'unreliable';
    return 'trusted';
}

export function mapConfidence(fakeScore) {
    return Math.round((1 - (fakeScore ?? 0)) * 100);
}

export function mapNewsItem(item) {
    const fakeScore = item.fakeScore ?? 0;
    return {
        id: String(item.newsId),
        newsId: item.newsId,
        representativeNewsProcessedId: item.representativeNewsProcessedId,
        sourceId: item.sourceId,
        source: item.sourceId != null ? `Fuente #${item.sourceId}` : '—',
        title: item.title,
        summary: item.summary,
        originalUrl: item.originalUrl,
        credibility: mapCredibility(fakeScore, item.highRisk),
        confidence: mapConfidence(fakeScore),
        sentiment: item.sentimentLabel || 'neutral',
        sentimentScore: item.sentimentScore,
        fakeScore,
        highRisk: item.highRisk ?? false,
        publishedAt: item.publishedAt,
        time: publishedAtToRelative(item.publishedAt),
        sources: item.sources || [],
    };
}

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
                return n.sentiment === 'negative';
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
