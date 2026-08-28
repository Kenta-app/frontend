// cliente http base — todas las peticiones al backend pasan por aquí
const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

// userId de sesión para header X-User-Id en rutas autenticadas
let authUserId = null;

export function setAuthUserId(userId) {
    authUserId = userId != null ? String(userId) : null;
}

export function getAuthUserId() {
    return authUserId;
}

// formatea errores de fastapi (detail string o array de validación)
function parseErrorDetail(detail) {
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail)) {
        return detail.map((d) => d.msg || d.message || JSON.stringify(d)).join(', ');
    }
    if (detail && typeof detail === 'object') {
        return detail.msg || detail.message || JSON.stringify(detail);
    }
    return 'Error desconocido';
}

// rutas que no usan wrapper { success, data }
function isDirectResponse(path) {
    return path.startsWith('/ml') || path === '/health';
}

export async function request(path, { method = 'GET', body, auth = false, userId, headers = {}, keepalive = false } = {}) {
    const url = `${BASE_URL}${path}`;
    const reqHeaders = {
        Accept: 'application/json',
        ...headers,
    };

    if (body != null) {
        reqHeaders['Content-Type'] = 'application/json';
    }

    const uid = userId ?? authUserId;
    if (auth && uid) {
        reqHeaders['X-User-Id'] = String(uid);
    }

    const res = await fetch(url, {
        method,
        headers: reqHeaders,
        body: body != null ? JSON.stringify(body) : undefined,
        keepalive: Boolean(keepalive),
    });

    let json = null;
    const text = await res.text();
    if (text) {
        try {
            json = JSON.parse(text);
        } catch {
            if (!res.ok) throw new Error(text || `HTTP ${res.status}`);
        }
    }

    if (!res.ok) {
        const message = json?.detail != null ? parseErrorDetail(json.detail) : text || `HTTP ${res.status}`;
        const err = new Error(message);
        err.status = res.status;
        if (json?.detail && typeof json.detail === 'object' && !Array.isArray(json.detail)) {
            err.code = json.detail.code;
            err.email = json.detail.email;
        }
        throw err;
    }

    if (json == null) return null;
    if (isDirectResponse(path)) return json;
    if (json.success === true && 'data' in json) return json.data;
    return json;
}

export { BASE_URL };

