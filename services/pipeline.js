import { request } from '../lib/apiClient';

export async function runPipeline(sourceId, userId) {
    return request(`/pipeline/run/${sourceId}`, {
        method: 'POST',
        auth: true,
        userId,
    });
}

export async function reprocessRawNews(rawNewsId, userId) {
    return request(`/pipeline/reprocess/${rawNewsId}`, {
        method: 'POST',
        auth: true,
        userId,
    });
}
