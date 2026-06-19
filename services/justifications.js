// justificaciones gemini — fuentes de verificación periodística
import { request } from '../lib/apiClient';

// genera o recupera fuentes para una predicción ml
export async function generateJustification({ predictionId, includeContext = true, regenerate = false }) {
    return request('/justifications/generate', {
        method: 'POST',
        body: {
            prediction_id: predictionId,
            include_context: includeContext,
            regenerate,
        },
    });
}

export async function getJustification(predictionId) {
    return request(`/justifications/${predictionId}`);
}

export async function clearJustificationCache(predictionId) {
    const qs = predictionId != null ? `?prediction_id=${predictionId}` : '';
    return request(`/justifications/cache${qs}`, { method: 'DELETE' });
}

export async function getJustificationCacheStats() {
    return request('/justifications/stats/cache');
}
