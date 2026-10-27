// peticiones de noticias — GET /news y GET /news/{id}
import { request } from '../lib/apiClient';
import { mapNewsItem } from '../lib/mappers/news';

export async function fetchNews({ page = 1, pageSize = 20, sourceId, title, timeRange, cursor, riskLevels } = {}) {
    const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
    if (sourceId != null) params.set('sourceId', String(sourceId));
    if (title) params.set('title', title);
    if (timeRange && timeRange !== 'all') params.set('timeRange', timeRange);
    if (cursor) params.set('cursor', cursor);
    if (Array.isArray(riskLevels) && riskLevels.length) params.set('riskLevels', riskLevels.join(','));
    else if (typeof riskLevels === 'string' && riskLevels) params.set('riskLevels', riskLevels);
    const data = await request(`/news?${params}`);
    return {
        items: (data.items || []).map(mapNewsItem),
        page: data.page,
        pageSize: data.pageSize,
        count: data.count,
        nextCursor: data.nextCursor || null,
    };
}

export async function fetchNewsById(id) {
    const data = await request(`/news/${id}`);
    return data ? mapNewsItem(data) : null;
}

// listado de fuentes para el buscador del home
export async function fetchSources() {
    try {
        const data = await request('/news/sources');
        if (Array.isArray(data)) return data;
    } catch (error) {
        // El backend actual no expone /news/sources: FastAPI lo interpreta
        // como /news/{news_id}. Mientras se incorpora la ruta, se derivan
        // las fuentes del catálogo de noticias.
        if (error?.status !== 404 && error?.status !== 422) throw error;
    }

    const data = await request('/news?page=1&pageSize=100');
    const unique = new Map();
    for (const item of data?.items || []) {
        if (item.sourceId == null) continue;
        const sourceId = Number(item.sourceId);
        if (!unique.has(sourceId)) {
            unique.set(sourceId, {
                sourceId,
                name: item.sourceName || `Fuente #${sourceId}`,
            });
        }
    }
    return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name));
}

