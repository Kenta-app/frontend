import { beforeEach, describe, expect, it, vi } from 'vitest';

const { request, finalizeInteractionTracking, flushInteractionQueue } = vi.hoisted(() => ({
    request: vi.fn(),
    finalizeInteractionTracking: vi.fn(),
    flushInteractionQueue: vi.fn(),
}));

vi.mock('../lib/apiClient', () => ({ request }));
vi.mock('../services/interactions', () => ({
    finalizeInteractionTracking,
    flushInteractionQueue,
}));

import { apiLogout } from '../services/auth';

describe('logout telemetry', () => {
    beforeEach(() => {
        request.mockReset();
        finalizeInteractionTracking.mockReset();
        flushInteractionQueue.mockReset();
        request.mockResolvedValue({ success: true });
        flushInteractionQueue.mockResolvedValue(undefined);
    });

    it('flushes the current user queue before invalidating the session', async () => {
        await apiLogout({ userId: 4 });

        expect(finalizeInteractionTracking).toHaveBeenCalledOnce();
        expect(flushInteractionQueue).toHaveBeenCalledWith({
            userId: 4,
            keepalive: true,
        });
        expect(request).toHaveBeenCalledWith('/auth/logout', {
            method: 'POST',
            auth: true,
        });
        expect(finalizeInteractionTracking.mock.invocationCallOrder[0]).toBeLessThan(
            flushInteractionQueue.mock.invocationCallOrder[0]
        );
        expect(flushInteractionQueue.mock.invocationCallOrder[0]).toBeLessThan(
            request.mock.invocationCallOrder[0]
        );
    });

    it('still logs out when telemetry delivery fails', async () => {
        flushInteractionQueue.mockRejectedValue(new Error('blocked'));

        await expect(apiLogout({ userId: 4 })).resolves.toEqual({ success: true });
        expect(request).toHaveBeenCalledOnce();
    });
});
