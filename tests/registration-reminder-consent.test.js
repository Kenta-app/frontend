import { beforeEach, describe, expect, it, vi } from 'vitest';

const { request } = vi.hoisted(() => ({ request: vi.fn() }));

vi.mock('../lib/apiClient', () => ({ request }));
vi.mock('../services/interactions', () => ({ flushInteractionQueue: vi.fn() }));

import { apiRegister } from '../services/auth';

describe('registration reminder consent', () => {
    beforeEach(() => {
        request.mockReset();
        request.mockResolvedValue({ verificationRequired: true });
    });

    it('sends the optional consent decision explicitly', async () => {
        await apiRegister({
            username: 'participant',
            email: 'participant@example.com',
            password: 'Valid-password-123!',
            birthDate: '2000-01-01',
            gender: 'female',
            acceptedTerms: true,
            termsVersion: '2026-08-28',
            privacyPolicyVersion: '2026-10-05',
            studyReminderOptIn: true,
        });

        expect(request).toHaveBeenCalledWith('/auth/register', {
            method: 'POST',
            body: expect.objectContaining({ studyReminderOptIn: true }),
        });
    });

    it('defaults to no reminder when consent is omitted', async () => {
        await apiRegister({
            username: 'participant',
            email: 'participant@example.com',
            password: 'Valid-password-123!',
        });

        expect(request.mock.calls[0][1].body.studyReminderOptIn).toBe(false);
    });
});
