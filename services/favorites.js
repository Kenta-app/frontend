// favoritos del usuario — POST/GET/DELETE /favorites
import { request } from '../lib/apiClient';
import { mapNewsItem } from '../lib/mappers/news';

export function mapFavoriteItem(item) {
    const news = mapNewsItem(item.news || {});
    return {
        ...news,
        favoriteId: item.favoriteId,
        savedAt: item.savedAt,
    };
}

export async function addFavorite(newsId, userId) {
    const data = await request('/favorites', {
        method: 'POST',
        auth: true,
        userId,
        body: { newsId: Number(newsId) },
    });
    return mapFavoriteItem(data);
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
    const data = await request(`/favorites/${newsId}`, { auth: true, userId });
    return data?.isFavorite === true;
}

export async function removeFavorite(newsId, userId) {
    return request(`/favorites/${newsId}`, {
        method: 'DELETE',
        auth: true,
        userId,
    });
}
