// capa pública de servicios — punto de entrada para las páginas
import { SAVED_NEWS } from '../mocks/news';
import { fetchNews, fetchNewsById } from './news';
import { filterNewsItems } from '../lib/mappers/news';
import { apiLogin, apiRegister } from './auth';

export { apiLogin, apiRegister };
export { fetchNews, fetchNewsById };
export { postReaction, deleteReaction, postView, postClick } from './interactions';
export {
    generateJustification,
    getJustification,
    clearJustificationCache,
    getJustificationCacheStats,
} from './justifications';
export { createSource, runIngestion, refreshNews } from './admin';
export { runPipeline, reprocessRawNews } from './pipeline';
export { getMlHealth, analyzeText, predictText } from './ml';
export { getHealth } from './health';

const delay = (ms = 120) => new Promise((r) => setTimeout(r, ms));

// listado paginado + filtro client-side
export async function getNews({ filter, page = 1, pageSize = 20, sourceId } = {}) {
    const result = await fetchNews({ page, pageSize, sourceId });
    return {
        ...result,
        items: filterNewsItems(result.items, filter),
    };
}

export async function getNewsById(id) {
    return fetchNewsById(id);
}

// mock — pendiente de endpoint real
export async function getSavedNews() {
    await delay(120);
    return SAVED_NEWS;
}

export async function deleteSavedNews(id) {
    await delay(100);
    return { ok: true, id };
}

// mock — perfil solo local
export async function apiUpdateProfile(data) {
    await delay(200);
    return { ...data };
}
