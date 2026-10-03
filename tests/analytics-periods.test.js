import { describe, expect, it } from 'vitest';

import { aggregateTimelineByPeriod } from '../lib/analyticsPeriods';


describe('analytics timeline aggregation', () => {
    it('aggregates the backend daily timeline without issuing per-bucket requests', () => {
        const result = aggregateTimelineByPeriod({
            timeline: [
                { date: '2026-09-28', views: 2, originalClicks: 1, detailClicks: 1, relatedClicks: 0 },
                { date: '2026-09-29', views: 3, originalClicks: 0, detailClicks: 2, relatedClicks: 1 },
            ],
            from: new Date(2026, 8, 28),
            to: new Date(2026, 9, 4),
            groupBy: 'week',
            locale: 'es-PE',
        });

        expect(result).toHaveLength(1);
        expect(result[0]).toMatchObject({
            totalViews: 5,
            totalClicks: 1,
            totalDetailClicks: 3,
            totalRelatedClicks: 1,
        });
    });
});
