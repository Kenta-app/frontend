import { beforeEach, describe, expect, it, vi } from 'vitest';

const { request } = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock('../lib/apiClient', () => ({ request }));
vi.mock('../services/interactions', () => ({
    finalizeInteractionTracking: vi.fn(),
    flushInteractionQueue: vi.fn(),
}));

import {
    apiCancelEmailChange,
    apiUpdateProfile,
    apiVerifyEmailChange,
} from '../services/auth';

describe('verified email changes', () => {
    beforeEach(() => request.mockReset());

    it('keeps the current email while returning the pending address', async () => {
        request.mockResolvedValue({
            userId: 7,
            username: 'usuario-7',
            email: 'actual@example.com',
            pendingEmail: 'nuevo@example.com',
            role: 'user',
            emailChangeRequired: true,
        });

        const result = await apiUpdateProfile({
            username: 'usuario-7',
            email: 'nuevo@example.com',
            currentPassword: 'Valid-123',
        });

        expect(request).toHaveBeenCalledWith('/auth/profile', {
            method: 'PATCH',
            auth: true,
            body: expect.objectContaining({
                email: 'nuevo@example.com',
                currentPassword: 'Valid-123',
            }),
        });
        expect(result.user.email).toBe('actual@example.com');
        expect(result.pendingEmail).toBe('nuevo@example.com');
        expect(result.emailChangeRequired).toBe(true);
    });

    it('verifies or cancels the pending email through authenticated endpoints', async () => {
        request.mockResolvedValue({ changed: true, email: 'nuevo@example.com' });
        await apiVerifyEmailChange({ code: '123456' });
        expect(request).toHaveBeenLastCalledWith('/auth/email-change/verify', {
            method: 'POST',
            auth: true,
            body: { code: '123456' },
        });

        request.mockResolvedValue({ cancelled: true });
        await apiCancelEmailChange();
        expect(request).toHaveBeenLastCalledWith('/auth/email-change', {
            method: 'DELETE',
            auth: true,
        });
    });
});
