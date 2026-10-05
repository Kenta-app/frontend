import { describe, expect, it } from 'vitest';

import { prepareQueuedEvents } from '../services/interactions';

describe('interaction queue preparation', () => {
    it('drops expired session events without blocking valid telemetry', () => {
        const now = Date.parse('2026-10-05T18:00:00.000Z');
        const result = prepareQueuedEvents([
            {
                type: 'session',
                timeSpentSec: 7,
                startedAt: '2026-10-02T16:42:28',
                sessionId: 'session-expired',
                eventId: 'event-expired',
            },
            {
                type: 'detail-click',
                newsId: 980,
                eventId: 'event-legacy-valid',
            },
            {
                type: 'view',
                newsId: 980,
                timeSpentSec: 15,
                eventId: 'event-current',
                queuedAt: '2026-10-05T17:59:00.000Z',
            },
        ], now);

        expect(result.dropped).toBe(1);
        expect(result.queue).toHaveLength(2);
        expect(result.payload).toEqual([
            {
                type: 'detail-click',
                newsId: 980,
                eventId: 'event-legacy-valid',
            },
            {
                type: 'view',
                newsId: 980,
                timeSpentSec: 15,
                eventId: 'event-current',
            },
        ]);
    });

    it('drops events whose queue timestamp is expired or invalid', () => {
        const now = Date.parse('2026-10-05T18:00:00.000Z');
        const result = prepareQueuedEvents([
            {
                type: 'click',
                newsId: 980,
                eventId: 'event-too-old',
                queuedAt: '2026-10-03T18:00:00.000Z',
            },
            {
                type: 'click',
                newsId: 980,
                eventId: 'event-invalid-date',
                queuedAt: 'not-a-date',
            },
        ], now);

        expect(result).toEqual({ queue: [], payload: [], dropped: 2 });
    });
});
