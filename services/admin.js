import { request } from '../lib/apiClient';

export async function createSource(body, userId) {
    return request('/admin/sources', {
        method: 'POST',
        auth: true,
        userId,
        body,
    });
}

export async function runIngestion(sourceId, userId) {
    return request(`/admin/ingestion/${sourceId}`, {
        method: 'POST',
        auth: true,
        userId,
    });
}

export async function refreshNews(newsId, userId) {
    return request(`/admin/news/${newsId}/refresh`, {
        method: 'POST',
        auth: true,
        userId,
    });
}
