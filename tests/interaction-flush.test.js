import { afterEach, describe, expect, it, vi } from 'vitest';

function deferredResponse() {
    let resolve;
    const promise = new Promise((done) => { resolve = done; });
    return { promise, resolve };
}

function createStorage(initial = {}) {
    const values = new Map(Object.entries(initial));
    return {
        getItem: vi.fn((key) => values.get(key) ?? null),
        setItem: vi.fn((key, value) => values.set(key, value)),
        removeItem: vi.fn((key) => values.delete(key)),
    };
}

async function waitFor(check) {
    for (let attempt = 0; attempt < 20; attempt += 1) {
        if (check()) return;
        await Promise.resolve();
    }
    throw new Error('Condition was not reached');
}

describe('interaction queue flushing', () => {
    afterEach(() => {
        vi.restoreAllMocks();
        vi.resetModules();
        delete globalThis.window;
        delete globalThis.fetch;
    });

    it('waits for an active flush and then sends events queued during it', async () => {
        const userId = 12;
        const key = `kenta:interaction-queue:${userId}`;
        const firstEvent = {
            type: 'session',
            timeSpentSec: 30,
            startedAt: new Date().toISOString(),
            sessionId: 'session-first',
            eventId: 'event-first',
            queuedAt: new Date().toISOString(),
        };
        const secondEvent = {
            type: 'session',
            timeSpentSec: 45,
            startedAt: new Date().toISOString(),
            sessionId: 'session-second',
            eventId: 'event-second',
            queuedAt: new Date().toISOString(),
        };
        const storage = createStorage({ [key]: JSON.stringify([firstEvent]) });
        globalThis.window = { localStorage: storage, setTimeout: vi.fn(() => 1) };

        const firstResponse = deferredResponse();
        const secondResponse = deferredResponse();
        globalThis.fetch = vi.fn()
            .mockReturnValueOnce(firstResponse.promise)
            .mockReturnValueOnce(secondResponse.promise);

        const { flushInteractionQueue } = await import('../services/interactions');
        const firstFlush = flushInteractionQueue({ userId });
        await waitFor(() => globalThis.fetch.mock.calls.length === 1);

        storage.setItem(key, JSON.stringify([firstEvent, secondEvent]));
        const logoutFlush = flushInteractionQueue({ userId, keepalive: true });
        expect(globalThis.fetch).toHaveBeenCalledTimes(1);

        firstResponse.resolve({ ok: true });
        await waitFor(() => globalThis.fetch.mock.calls.length === 2);
        const secondPayload = JSON.parse(globalThis.fetch.mock.calls[1][1].body);
        expect(secondPayload.events).toEqual([
            expect.objectContaining({ eventId: 'event-second' }),
        ]);

        secondResponse.resolve({ ok: true });
        await Promise.all([firstFlush, logoutFlush]);
        expect(storage.getItem(key)).toBeNull();
    });
});
