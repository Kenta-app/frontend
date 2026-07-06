// peticiones de noticias — GET /news y GET /news/{id}
import { request } from '../lib/apiClient';
import { mapNewsItem } from '../lib/mappers/news';

export async function fetchNews({ page = 1, pageSize = 20, sourceId } = {}) {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (sourceId != null) params.set('sourceId', String(sourceId));
    const data = await request(`/news?${params}`);
    return {
        items: (data.items || []).map(mapNewsItem),
        page: data.page,
        pageSize: data.pageSize,
        count: data.count,
    };
}

export async function fetchNewsById(id) {
    const data = await request(`/news/${id}`);
    return data ? mapNewsItem(data) : null;
}

// listado de fuentes para el buscador del home
export async function fetchSources() {
    const data = await request('/news/sources');
    return Array.isArray(data) ? data : [];
}
