import { request } from '../lib/apiClient';

export async function getMlHealth() {
    return request('/ml/health');
}

export async function analyzeText(body) {
    return request('/ml/analyze', {
        method: 'POST',
        body,
    });
}

export async function predictText(text) {
    return request('/ml/predict', {
        method: 'POST',
        body: { text },
    });
}
