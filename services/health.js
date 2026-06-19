import { request } from '../lib/apiClient';

export async function getHealth() {
    return request('/health');
}
