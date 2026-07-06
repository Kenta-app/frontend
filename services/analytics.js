import { request } from '../lib/apiClient';

export async function getEngagementAnalytics({ fromDate, toDate, newsId, userId } = {}) {
    const params = new URLSearchParams();
    if (fromDate) params.set('fromDate', fromDate);
    if (toDate) params.set('toDate', toDate);
    if (newsId != null && newsId !== '') params.set('newsId', String(newsId));

    const query = params.toString();
    const path = `/admin/analytics/engagement${query ? `?${query}` : ''}`;

    return request(path, { auth: true, userId });
}
