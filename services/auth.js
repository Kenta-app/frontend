// Peticiones de autenticación.
import { request } from '../lib/apiClient';
import { mapUser } from '../lib/mappers/user';
import { finalizeInteractionTracking, flushInteractionQueue } from './interactions';

export async function apiLogin({ email, password, remember = false }) {
    const data = await request('/auth/login', {
        method: 'POST',
        body: { email, password, remember },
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
    studyReminderOptIn = false,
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
            studyReminderOptIn,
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

export async function apiForgotPassword({ email }) {
    return request('/auth/forgot-password', {
        method: 'POST',
        body: { email },
    });
}

export async function apiResetPassword({ token, newPassword }) {
    return request('/auth/reset-password', {
        method: 'POST',
        body: { token, newPassword },
    });
}

export async function apiUpdateProfile({ username, email, birthDate, gender, currentPassword }) {
    const data = await request('/auth/profile', {
        method: 'PATCH',
        auth: true,
        body: {
            username,
            email,
            birthDate: birthDate || null,
            gender: gender || null,
            currentPassword: currentPassword || null,
        },
    });
    return {
        user: mapUser(data),
        emailChangeRequired: Boolean(data.emailChangeRequired),
        pendingEmail: data.pendingEmail || null,
    };
}

export async function apiVerifyEmailChange({ code }) {
    return request('/auth/email-change/verify', {
        method: 'POST',
        auth: true,
        body: { code },
    });
}

export async function apiCancelEmailChange() {
    return request('/auth/email-change', {
        method: 'DELETE',
        auth: true,
    });
}

export async function apiDeleteAccount({ currentPassword, userId }) {
    finalizeInteractionTracking();
    try {
        await flushInteractionQueue({ userId, keepalive: true });
    } catch {
        // Telemetry must not prevent the account owner from deleting the account.
    }
    return request('/auth/account', {
        method: 'DELETE',
        auth: true,
        userId,
        body: { currentPassword },
    });
}

export async function apiChangePassword({ currentPassword, newPassword }) {
    return request('/auth/change-password', {
        method: 'POST',
        auth: true,
        body: { currentPassword, newPassword },
    });
}

export async function apiGetCurrentUser() {
    const data = await request('/auth/me', { auth: true });
    return mapUser(data);
}

export async function apiLogout({ userId } = {}) {
    // SessionTracker first enqueues its final snapshot while the current
    // account is still authenticated. The following flush can then deliver it
    // before the cookie is invalidated.
    finalizeInteractionTracking();
    // Batch telemetry is intentionally delayed to reduce requests. Flush it
    // while the authentication cookie is still valid so a quick account
    // switch cannot strand the previous user's events in localStorage.
    try {
        await flushInteractionQueue({ userId, keepalive: true });
    } catch {
        // Telemetry must never prevent a user from signing out.
    }
    return request('/auth/logout', { method: 'POST', auth: true });
}

export async function apiConfirmDrawRead({ drawId }) {
    return request('/draw/confirm-read', {
        method: 'POST',
        auth: true,
        body: { drawId },
    });
}
