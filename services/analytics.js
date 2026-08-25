import { request } from '../lib/apiClient';

function pickNumber(source, keys) {
    if (!source || typeof source !== 'object') return 0;
    for (const key of keys) {
        if (source[key] != null && source[key] !== '') {
            const n = Number(source[key]);
            if (Number.isFinite(n)) return n;
        }
    }
    return 0;
}

export function mapEngagementSummary(raw) {
    const source = raw?.summary && typeof raw.summary === 'object' ? raw.summary : raw || {};
    return {
        totalViews: pickNumber(source, ['totalViews', 'total_views', 'views']),
        totalClicks: pickNumber(source, ['totalClicks', 'total_clicks', 'clicks']),
        totalDetailClicks: pickNumber(source, [
            'totalDetailClicks',
            'total_detail_clicks',
            'detailClicks',
            'detail_clicks',
        ]),
        averageTimeSpentSec: pickNumber(source, [
            'averageTimeSpentSec',
            'average_time_spent_sec',
            'avgTimeSpentSec',
            'avg_time_spent_sec',
        ]),
    };
}

export async function getEngagementAnalytics({ fromDate, toDate, newsId, userId } = {}) {
    const params = new URLSearchParams();
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    if (newsId != null && newsId !== '') params.set('newsId', String(newsId));

    const query = params.toString();
    const path = `/admin/analytics/engagement${query ? `?${query}` : ''}`;
    const data = await request(path, { auth: true, userId });

    return {
        ...(data && typeof data === 'object' ? data : {}),
        summary: mapEngagementSummary(data),
    };
}
