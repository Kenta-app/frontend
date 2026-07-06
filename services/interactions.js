// interacciones de usuario — requiere header X-User-Id (auth: true)
import { request, BASE_URL, getAuthUserId } from '../lib/apiClient';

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

// click en noticia del feed para abrir detalle
export async function postDetailClick({ newsId, userId }) {
    return request('/interactions/detail-click', {
        method: 'POST',
        auth: true,
        userId,
        body: { newsId: Number(newsId) },
    });
}

// tiempo de sesión en la app (segundos)
export function postSession({ timeSpentSec, durationSec, userId }) {
    const uid = userId ?? getAuthUserId();
    if (!uid) return Promise.resolve();

    const seconds = Number(timeSpentSec ?? durationSec);
    if (!seconds || seconds < 1) return Promise.resolve();

    const url = `${BASE_URL}/interactions/session`;
    const body = JSON.stringify({ timeSpentSec: seconds });

    return fetch(url, {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'X-User-Id': String(uid),
        },
        body,
        keepalive: true,
    }).catch(() => {});
}

