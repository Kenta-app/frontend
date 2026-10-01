// Peticiones de autenticación.
import { request } from '../lib/apiClient';
import { mapUser } from '../lib/mappers/user';

export async function apiLogin({ email, password }) {
    const data = await request('/auth/login', {
        method: 'POST',
        body: { email, password },
    });
    return mapUser(data);
}

export async function apiRegister({
    username,
    email,
    password,
    birthDate,
    gender,
    acceptedTerms,
    termsVersion,
    privacyPolicyVersion,
}) {
    return request('/auth/register', {
        method: 'POST',
        body: {
            username,
            email,
            password,
            birthDate,
            gender,
            acceptedTerms,
            termsVersion,
            privacyPolicyVersion,
        },
    });
}

export async function apiVerifyEmail({ email, code }) {
    const data = await request('/auth/verify-email', {
        method: 'POST',
        body: { email, code },
    });
    return mapUser(data);
}

export async function apiResendVerification({ email }) {
    return request('/auth/resend-verification', {
        method: 'POST',
        body: { email },
    });
}

export async function apiChangePassword({ email, currentPassword, newPassword }) {
    return request('/auth/change-password', {
        method: 'POST',
        body: { email, currentPassword, newPassword },
    });
}
