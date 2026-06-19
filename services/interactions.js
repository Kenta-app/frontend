import { request } from '../lib/apiClient';

export async function postReaction({ newsId, reaction, userId }) {
    return request('/interactions/reaction', {
        method: 'POST',
        auth: true,
        userId,
        body: { newsId: Number(newsId), reaction },
    });
}

export async function deleteReaction(newsId, userId) {
    return request(`/interactions/reaction/${newsId}`, {
        method: 'DELETE',
        auth: true,
        userId,
    });
}

export async function postView({ newsId, timeSpentSec, userId }) {
    return request('/interactions/view', {
        method: 'POST',
        auth: true,
        userId,
        body: { newsId: Number(newsId), timeSpentSec },
    });
}

export async function postClick({ newsId, userId }) {
    return request('/interactions/click', {
        method: 'POST',
        auth: true,
        userId,
        body: { newsId: Number(newsId) },
    });
}
