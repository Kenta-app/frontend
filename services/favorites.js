// favoritos del usuario — POST/GET/DELETE /favorites
import { request } from '../lib/apiClient';
import { mapNewsItem } from '../lib/mappers/news';

export function mapFavoriteItem(item) {
    if (!item || typeof item !== 'object') {
        return { favoriteId: null, savedAt: null };
    }
    const newsPayload = item.news && typeof item.news === 'object' ? item.news : item;
    const news = mapNewsItem(newsPayload);
    return {
        ...news,
        favoriteId: item.favoriteId,
        savedAt: item.savedAt,
        newsId: item.newsId ?? news.newsId,
    };
}

export async function addFavorite(newsId, userId) {
    const data = await request('/favorites', {
        method: 'POST',
        auth: true,
        userId,
        body: { newsId: Number(newsId) },
    });
    try {
        return mapFavoriteItem(data);
    } catch {
        return data;
    }
}

export async function fetchFavorites({ page = 1, pageSize = 20, userId } = {}) {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    const data = await request(`/favorites?${params}`, { auth: true, userId });
    return {
        items: (data.items || []).map(mapFavoriteItem),
        page: data.page,
        pageSize: data.pageSize,
        count: data.count,
        total: data.total,
    };
}

export async function checkFavorite(newsId, userId) {
    try {
        const data = await request(`/favorites/${newsId}`, { auth: true, userId });
        if (data == null) return false;
        if (typeof data.isFavorite === 'boolean') return data.isFavorite;
        return Boolean(data.favoriteId || data.newsId);
    } catch (err) {
        if (err?.status === 404) return false;
        throw err;
    }
}

export async function removeFavorite(newsId, userId) {
    return request(`/favorites/${newsId}`, {
        method: 'DELETE',
        auth: true,
        userId,
    });
}
