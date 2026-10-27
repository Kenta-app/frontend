import { describe, expect, it } from 'vitest';

import {
    filterNewsItems,
    getEvidenceAssessmentBadge,
    getEvidenceSourceBadge,
    mapCredibility,
    mapNewsItem,
} from '../lib/mappers/news';


describe('fake-news risk policy mapping', () => {
    it('prefers the canonical backend risk level', () => {
        expect(mapCredibility(0.79, 'indeterminate', { low: 0.3, high: 0.8 })).toBe('unreliable');
        expect(mapCredibility(0.2, 'likely_fake', { low: 0.3, high: 0.8 })).toBe('fake');
    });

    it('keeps a withheld official-source assessment distinct from low risk', () => {
        const item = mapNewsItem({
            newsId: 3,
            title: 'Publicación oficial',
            fakeScore: null,
            riskLevel: 'not_assessed',
            analysisStatus: 'withheld_source_policy',
            sourceAuthority: { authority_type: 'official_state_publisher' },
        });

        expect(item.credibility).toBe('unassessed');
        expect(item.fakeScore).toBeNull();
        expect(item.fakeScorePercent).toBeNull();
        expect(item.confidence).toBeNull();
        expect(item.highRisk).toBe(false);
        expect(item.sourceAuthority.authority_type).toBe('official_state_publisher');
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

describe('evidence assessment mapping', () => {
    const t = (key) => key;

    it('keeps aggregate evidence separate from the model risk category', () => {
        const item = mapNewsItem({
            newsId: 4,
            title: 'Noticia',
            fakeScore: 0.2,
            riskLevel: 'likely_real',
            evidenceAssessment: { status: 'mixed', distinctPublisherSources: 2 },
        });

        expect(item.credibility).toBe('trusted');
        expect(item.evidenceAssessment.status).toBe('mixed');
        expect(getEvidenceAssessmentBadge(item.evidenceAssessment, t)).toEqual({
            tone: 'warning',
            label: 'detail.evidenceStatus.mixed',
            status: 'mixed',
        });
    });

    it('labels each source by stance', () => {
        expect(getEvidenceSourceBadge({ evidenceStance: 'refutes' }, t).tone).toBe('danger');
        expect(getEvidenceSourceBadge({ evidenceStance: 'discusses' }, t).tone).toBe('neutral');
    });

    it('labels the original publication as primary context rather than corroboration', () => {
        expect(getEvidenceSourceBadge({
            evidenceStance: 'discusses',
            assessmentMethod: 'original_publication_context',
        }, t)).toEqual({
            tone: 'primary',
            label: 'detail.evidenceSourceRole.primaryContext',
            stance: 'discusses',
            sourceRole: 'primary_context',
        });
    });
});
