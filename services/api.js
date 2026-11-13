// capa pública de servicios — punto de entrada para las páginas
import { fetchNews, fetchNewsById, fetchSources } from './news';
import { filterNewsItems } from '../lib/mappers/news';
import { apiCancelEmailChange, apiChangePassword, apiConfirmDrawRead, apiDeleteAccount, apiForgotPassword, apiGetCurrentUser, apiLogin, apiLogout, apiRegister, apiResendVerification, apiResetPassword, apiUpdateProfile, apiVerifyEmail, apiVerifyEmailChange } from './auth';
import {
    addFavorite,
    fetchFavorites,
    checkFavorite,
    removeFavorite,
} from './favorites';

export { apiCancelEmailChange, apiChangePassword, apiDeleteAccount, apiForgotPassword, apiGetCurrentUser, apiLogin, apiLogout, apiRegister, apiResendVerification, apiResetPassword, apiUpdateProfile, apiVerifyEmail, apiVerifyEmailChange };
export { apiConfirmDrawRead as confirmDrawRead };
export { fetchNews, fetchNewsById, fetchSources };
export { addFavorite, fetchFavorites, checkFavorite, removeFavorite };
export { createClientEventId, postView, postClick, postDetailClick, postRelatedSourceClick, postSession, postReaction, deleteReaction, getReaction } from './interactions';
export { getChartAnalytics, getEngagementAnalytics, getParticipantEvents } from './analytics';

export async function getSources() {
    return fetchSources();
}

// listado paginado + filtro client-side
export async function getNews({ filter, page = 1, pageSize = 20, sourceId, title, timeRange, cursor, riskLevels } = {}) {
    const result = await fetchNews({ page, pageSize, sourceId, title, timeRange, cursor, riskLevels });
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
