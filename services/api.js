// capa pública de servicios — punto de entrada para las páginas
import { fetchNews, fetchNewsById, fetchSources } from './news';
import { filterNewsItems } from '../lib/mappers/news';
import { apiChangePassword, apiGetCurrentUser, apiLogin, apiLogout, apiRegister, apiResendVerification, apiVerifyEmail } from './auth';
import {
    addFavorite,
    fetchFavorites,
    checkFavorite,
    removeFavorite,
} from './favorites';

export { apiChangePassword, apiGetCurrentUser, apiLogin, apiLogout, apiRegister, apiResendVerification, apiVerifyEmail };
export { fetchNews, fetchNewsById, fetchSources };
export { addFavorite, fetchFavorites, checkFavorite, removeFavorite };
export { createClientEventId, postView, postClick, postDetailClick, postSession, postReaction, deleteReaction, getReaction } from './interactions';
export {
    generateJustification,
    getJustification,
} from './justifications';
export { getEngagementAnalytics, getParticipantEvents } from './analytics';

export async function getSources() {
    return fetchSources();
}

// listado paginado + filtro client-side
export async function getNews({ filter, page = 1, pageSize = 20, sourceId, title, timeRange, cursor } = {}) {
    const result = await fetchNews({ page, pageSize, sourceId, title, timeRange, cursor });
    return {
        ...result,
        items: filterNewsItems(result.items, filter),
    };
}

export async function getNewsById(id) {
    return fetchNewsById(id);
}

export async function getSavedNews(userId, { page = 1, pageSize = 50 } = {}) {
    const result = await fetchFavorites({ page, pageSize, userId });
    return result.items;
}

export async function deleteSavedNews(newsId, userId) {
    return removeFavorite(newsId, userId);
}

// perfil solo local
const delay = (ms = 200) => new Promise((r) => setTimeout(r, ms));

export async function apiUpdateProfile(data) {
    await delay(200);
    return { ...data };
}
