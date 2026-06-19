// interacciones de usuario — requiere header X-User-Id (auth: true)
import { request } from '../lib/apiClient';

// reacción útil (1) o no útil (-1)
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

// tiempo de lectura en segundos
export async function postView({ newsId, timeSpentSec, userId }) {
    return request('/interactions/view', {
        method: 'POST',
        auth: true,
        userId,
        body: { newsId: Number(newsId), timeSpentSec },
    });
}

// click en enlace original
export async function postClick({ newsId, userId }) {
    return request('/interactions/click', {
        method: 'POST',
        auth: true,
        userId,
        body: { newsId: Number(newsId) },
    });
}
