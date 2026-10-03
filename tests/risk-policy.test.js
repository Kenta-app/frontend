import { describe, expect, it } from 'vitest';

import { filterNewsItems, mapCredibility, mapNewsItem } from '../lib/mappers/news';


describe('fake-news risk policy mapping', () => {
    it('prefers the canonical backend risk level', () => {
        expect(mapCredibility(0.79, 'indeterminate', { low: 0.3, high: 0.8 })).toBe('unreliable');
        expect(mapCredibility(0.2, 'likely_fake', { low: 0.3, high: 0.8 })).toBe('fake');
    });

    it('uses the backend thresholds as a backwards-compatible fallback', () => {
        expect(mapCredibility(0.8, null, { low: 0.3, high: 0.8 })).toBe('fake');
        expect(mapCredibility(0.5, null, { low: 0.3, high: 0.8 })).toBe('unreliable');
        expect(mapCredibility(0.3, null, { low: 0.3, high: 0.8 })).toBe('trusted');
    });

    it('filters the mapped risk category without inventing another cutoff', () => {
        const items = [
            mapNewsItem({ newsId: 1, title: 'A', fakeScore: 0.76, riskLevel: 'indeterminate' }),
            mapNewsItem({ newsId: 2, title: 'B', fakeScore: 0.76, riskLevel: 'likely_fake' }),
        ];

        expect(filterNewsItems(items, 'fake').map((item) => item.newsId)).toEqual([2]);
        expect(filterNewsItems(items, 'unreliable').map((item) => item.newsId)).toEqual([1]);
    });
});
