// peticiones de autenticación — POST /auth/login y /auth/register
import { request } from '../lib/apiClient';
import { mapUser } from '../lib/mappers/user';

export async function apiLogin({ email, password }) {
    const data = await request('/auth/login', {
        method: 'POST',
        body: { email, password },
    });
    return mapUser(data);
}

export async function apiRegister({ username, email, password }) {
    const data = await request('/auth/register', {
        method: 'POST',
        body: { username, email, password },
    });
    return mapUser(data);
}
