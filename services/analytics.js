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
        totalRelatedClicks: pickNumber(source, ['totalRelatedClicks', 'total_related_clicks']),
        averageTimeSpentSec: pickNumber(source, [
            'averageTimeSpentSec',
            'average_time_spent_sec',
            'avgTimeSpentSec',
            'avg_time_spent_sec',
        ]),
        totalReadingTimeSec: pickNumber(source, ['totalReadingTimeSec', 'total_reading_time_sec']),
        uniqueUsers: pickNumber(source, ['uniqueUsers', 'unique_users']),
        totalSessions: pickNumber(source, ['totalSessions', 'total_sessions']),
        totalAppTimeSec: pickNumber(source, ['totalAppTimeSec', 'total_app_time_sec']),
        averageSessionSec: pickNumber(source, ['averageSessionSec', 'average_session_sec']),
        positiveReactions: pickNumber(source, ['positiveReactions', 'positive_reactions']),
        negativeReactions: pickNumber(source, ['negativeReactions', 'negative_reactions']),
        totalFavorites: pickNumber(source, ['totalFavorites', 'total_favorites']),
    };
}

export async function getEngagementAnalytics({
    fromDate,
    toDate,
    newsId,
    includeParticipants = true,
    userId,
} = {}) {
    const params = new URLSearchParams();
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    if (newsId != null && newsId !== '') params.set('newsId', String(newsId));
    params.set('includeParticipants', String(includeParticipants));

    const query = params.toString();
    const path = `/admin/analytics/engagement${query ? `?${query}` : ''}`;
    const data = await request(path, { auth: true, userId });

    return {
        ...(data && typeof data === 'object' ? data : {}),
        summary: mapEngagementSummary(data),
    };
}

export async function getParticipantEvents({ participantId, fromDate, toDate, userId } = {}) {
    const params = new URLSearchParams();
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    const query = params.toString();
    return request(`/admin/analytics/participants/${participantId}/events${query ? `?${query}` : ''}`, {
        auth: true,
        userId,
    });
}

export async function getChartAnalytics({ fromDate, toDate, userId } = {}) {
    const params = new URLSearchParams();
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    const query = params.toString();
    return request(`/admin/analytics/charts${query ? `?${query}` : ''}`, {
        auth: true,
        userId,
    });
}
