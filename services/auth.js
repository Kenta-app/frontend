// peticiones de autenticación — POST /auth/login y /auth/register
import { request } from '../lib/apiClient';
import { mapUser } from '../lib/mappers/user';

export async function apiLogin({ username, password }) {
    const data = await request('/auth/login', {
        method: 'POST',
        body: { username, password },
    });
    return mapUser(data);
}

export async function apiRegister({ username, email, password, birthDate, gender }) {
    const data = await request('/auth/register', {
        method: 'POST',
        body: { username, email, password, birthDate, gender },
    });
    return mapUser(data);
}

