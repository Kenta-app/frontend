// transforma respuestas del backend al formato que usa la ui
import { parseApiDate, publishedAtToRelative } from '../time';

// convierte score decimal (0–1) a porcentaje entero
export function toPercent(score) {
    const n = Number(score);
    if (Number.isNaN(n)) return 0;
    return Math.round(Math.min(1, Math.max(0, n)) * 100);
}

// clasifica confiabilidad según fakeScore y highRisk
export function mapCredibility(fakeScore, riskLevel, riskThresholds) {
    if (riskLevel === 'not_assessed') return 'unassessed';
    const score = Number(fakeScore) || 0;
    if (riskLevel === 'likely_fake') return 'fake';
    if (riskLevel === 'indeterminate') return 'unreliable';
    if (riskLevel === 'likely_real') return 'trusted';
    const low = Number(riskThresholds?.low ?? 0.35);
    const high = Number(riskThresholds?.high ?? 0.75);
    if (score >= high) return 'fake';
    if (score > low) return 'unreliable';
    return 'trusted';
}

// confianza inversa al fakeScore — usada para borde del card
export function mapConfidence(fakeScore) {
    if (fakeScore == null) return null;
    return toPercent(1 - (Number(fakeScore) || 0));
}

export function getRiskTone(news) {
    return {
        fake: 'danger',
        unreliable: 'warning',
        trusted: 'success',
        unassessed: 'primary',
    }[news?.credibility] || 'muted';
}

// badge de confiabilidad para tags (sin porcentaje)
export function getCredibilityBadge(news, t) {
    if (news.credibility === 'unassessed') {
        return { tone: 'muted', label: t('badges.notAssessed') };
    }
    if (news.credibility === 'fake') {
        return { tone: 'danger', label: t('badges.possibleFake') };
    }
    if (news.credibility === 'unreliable') {
        return { tone: 'warning', label: t('badges.unreliable') };
    }
    return { tone: 'success', label: t('badges.trusted') };
}

export function getEvidenceAssessmentBadge(assessment, t) {
    const status = assessment?.status || 'insufficient_evidence';
    const tone = {
        supported: 'success',
        disputed: 'danger',
        mixed: 'warning',
        insufficient_evidence: 'muted',
    }[status] || 'muted';
    return { tone, label: t(`detail.evidenceStatus.${status}`), status };
}

export function getEvidenceSourceBadge(source, t) {
    if (source?.assessmentMethod === 'original_publication_context' || source?.sourceRole === 'primary_context') {
        return {
            tone: 'primary',
            label: t('detail.evidenceSourceRole.primaryContext'),
            stance: 'discusses',
            sourceRole: 'primary_context',
        };
    }
    const stance = source?.evidenceStance || 'discusses';
    const tone = {
        supports: 'success',
        refutes: 'danger',
        discusses: 'neutral',
        unrelated: 'muted',
    }[stance] || 'muted';
    return { tone, label: t(`detail.evidenceStance.${stance}`), stance, sourceRole: 'independent_evidence' };
}

// badge de sentimiento — agree / disagree / discuss (sin porcentaje)
export function getSentimentBadge(news, t) {
    const label = news.sentimentLabel || news.sentiment;
    if (!label) return null;

    switch (label) {
        case 'agree':
            return { tone: 'success', label: t('badges.agree') };
        case 'disagree':
            return { tone: 'danger', label: t('badges.disagree') };
        case 'discuss':
            return { tone: 'warning', label: t('badges.discuss') };
        case 'unrelated':
            return { tone: 'muted', label: t('badges.unrelated') };
        case 'negative':
            return { tone: 'danger', label: t('badges.negativeSentiment') };
        case 'positive':
            return { tone: 'success', label: t('badges.positiveSentiment') };
        case 'neutral':
        default:
            return { tone: 'neutral', label: t('badges.neutralSentiment') };
    }
}

// etiqueta traducida de sentimiento para el sidebar del detalle
export function getSentimentLabel(news, t) {
    const key = news.sentimentLabel || news.sentiment;
    if (!key) return null;
    const translated = t(`badges.${key}`);
    return translated !== `badges.${key}` ? translated : key;
}

export function getNewsDisplayTitle(news, t) {
    if (!news?.isSocialPost) return news?.title || '';
    const account = String(news.sourceAccount || '').replace(/^@/, '').trim();
    if (account) return t('detail.socialPostBy', { account });
    return t('detail.socialPost');
}

function pickNewsText(item) {
    const candidates = [
        item.content,
        item.body,
        item.fullSummary,
        item.summaryText,
        item.excerpt,
        item.summary,
    ];
    return candidates
        .filter((value) => typeof value === 'string' && value.trim())
        .reduce((best, current) => (current.trim().length > best.length ? current.trim() : best), '');
}

function normalizeExternalLinks(value) {
    if (!Array.isArray(value)) return [];
    return value
        .filter((url) => typeof url === 'string' && url.trim())
        .map((url) => url.trim())
        .slice(0, 5);
}

function inferContentType(item) {
    const explicit = item.contentType || item.content_type;
    if (explicit) return explicit;
    const url = String(item.originalUrl || item.original_url || '').toLowerCase();
    const source = String(item.sourceName || item.source || '').toLowerCase();
    if (url.includes('x.com/') || url.includes('twitter.com/') || source.includes('twitter') || source === 'x') {
        return 'social_post';
    }
    return 'article';
}

function isDuplicatedTitleBody(title, body) {
    const foldedTitle = foldText(title);
    const foldedBody = foldText(body);
    if (!foldedTitle || !foldedBody) return false;
    return foldedTitle === foldedBody || foldedBody.startsWith(foldedTitle);
}

function isRedundantSocialSummary(summary, displayText) {
    const foldedSummary = foldText(summary);
    const foldedPost = foldText(displayText);
    if (!foldedSummary) return true;
    if (!foldedPost) return false;
    if (foldedSummary === foldedPost) return true;
    if (foldedSummary.startsWith(foldedPost) || foldedPost.startsWith(foldedSummary)) return true;

    const postWords = foldedPost.split(' ');
    const summaryWords = foldedSummary.split(' ');
    if (postWords.length < 8 || summaryWords.length < postWords.length * 0.85) return false;
    const postSet = new Set(postWords);
    const summarySet = new Set(summaryWords);
    const overlap = [...postSet].filter((word) => summarySet.has(word)).length / Math.max(postSet.size, 1);
    return overlap >= 0.8;
}

function displayTextForItem(item, contentType) {
    const text = normalizeNewsText(item.displayText || item.display_text || '');
    if (text) return text;
    if (contentType !== 'social_post') return '';
    const fallback = normalizeNewsText(item.content || item.summary || '');
    return isDuplicatedTitleBody(item.title, fallback) ? '' : fallback;
}

function foldText(value) {
    return String(value)
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

// el backend a veces concatena el título al inicio del summary
function stripRepeatedTitle(summary, title) {
    if (!summary || !title) return summary || '';
    const foldedTitle = foldText(title);
    const foldedSummary = foldText(summary);
    if (!foldedTitle || !foldedSummary.startsWith(foldedTitle.split(' ').slice(0, 6).join(' '))) {
        return summary;
    }

    const titleWords = foldedTitle.split(' ');
    const rawWords = summary.trim().split(/\s+/);
    let matched = 0;
    let used = 0;
    while (matched < titleWords.length && used < rawWords.length) {
        const foldedWord = foldText(rawWords[used]);
        if (!foldedWord) {
            used += 1;
            continue;
        }
        if (
            foldedWord === titleWords[matched] ||
            foldedWord.startsWith(titleWords[matched]) ||
            titleWords[matched].startsWith(foldedWord)
        ) {
            matched += 1;
            used += 1;
            continue;
        }
        break;
    }
    if (matched < Math.ceil(titleWords.length * 0.85)) return summary;
    const rest = rawWords.slice(used).join(' ').trim();
    return rest.length >= 24 ? rest : summary;
}

function normalizeNewsText(text) {
    return String(text)
        .replace(/\u00a0/g, ' ')
        .replace(/\s+/g, ' ')
        .replace(/([a-záéíóúüñ])([A-ZÁÉÍÓÚÜÑ])/g, '$1 $2')
        .replace(/,([^\s])/g, ', $1')
        .replace(/:([^\s])/g, ': $1')
        .replace(/\s+,/g, ',')
        .replace(/ {2,}/g, ' ')
        .trim();
}

function looksCompleteSentence(text) {
    return /[.!?…»"')\]]$/.test(String(text).trim());
}

// si el modelo corta a mitad de palabra, cierra en la última palabra completa
function closeTruncatedText(text) {
    const value = String(text).trim();
    if (!value || looksCompleteSentence(value)) return value;
    const withoutLast = value.replace(/\s+\S+$/, '').trim();
    if (withoutLast.length < 24) return `${value}…`;
    return /[.!?…]$/.test(withoutLast) ? withoutLast : `${withoutLast}…`;
}

export function formatNewsSummary(item) {
    const raw = pickNewsText(item);
    if (!raw) return '';
    const withoutTitle = stripRepeatedTitle(raw, item.title);
    return closeTruncatedText(normalizeNewsText(withoutTitle));
}

// mapeo principal: publishedNews del api → objeto de la ui
export function mapNewsItem(item) {
    const fakeScore = item.fakeScore == null ? null : Number(item.fakeScore);
    const riskLevel = item.riskLevel || item.risk_level || null;
    const riskThresholds = item.riskThresholds || item.risk_thresholds || null;
    const sentimentLabel = item.sentimentLabel || null;
    const contentType = inferContentType(item);
    const displayText = displayTextForItem(item, contentType);
    const rawSummary = formatNewsSummary(item);
    const summary =
        contentType === 'social_post' && isRedundantSocialSummary(rawSummary, displayText)
            ? ''
            : rawSummary;
    return {
        id: String(item.newsId),
        newsId: item.newsId,
        representativeNewsProcessedId: item.representativeNewsProcessedId,
        sourceId: item.sourceId,
        source: item.sourceName || (item.sourceId != null ? `Fuente #${item.sourceId}` : '—'),
        sourceAccount: item.sourceAccount || null,
        title: item.title,
        summary,
        leadText: contentType === 'social_post' && displayText ? displayText : summary,
        displayText,
        contentType,
        isSocialPost: contentType === 'social_post',
        contentWarning: item.contentWarning || item.content_warning || null,
        externalLinks: normalizeExternalLinks(item.externalLinks || item.external_links),
        originalUrl: item.originalUrl,
        imageUrl: item.imageUrl || null,
        credibility: mapCredibility(fakeScore, riskLevel, riskThresholds),
        confidence: mapConfidence(fakeScore),
        fakeScorePercent: fakeScore == null ? null : toPercent(fakeScore),
        sentimentLabel,
        sentiment: sentimentLabel,
        sentimentScore: item.sentimentScore != null ? Number(item.sentimentScore) : null,
        sentimentScorePercent: item.sentimentScore != null ? toPercent(item.sentimentScore) : null,
        fakeScore,
        riskLevel,
        riskThresholds,
        highRisk: riskLevel ? riskLevel === 'likely_fake' : Boolean(item.highRisk),
        analysisStatus: item.analysisStatus || item.analysis_status || 'available',
        sourceAuthority: item.sourceAuthority || item.source_authority || null,
        socialContext: item.socialContext || item.social_context || null,
        publishedAt: item.publishedAt,
        time: publishedAtToRelative(item.publishedAt),
        sources: item.justificationSources || item.sources || [],
        evidenceAssessment: item.evidenceAssessment || item.evidence_assessment || null,
    };
}

// filtros de búsqueda del home (título, fuente, tiempo — en cliente)
export function matchesTimeRange(publishedAt, timeRange) {
    if (!timeRange || timeRange === 'all' || !publishedAt) return true;
    const then = parseApiDate(publishedAt);
    const now = new Date();
    const diffMs = now - then;
    const diffDays = diffMs / (1000 * 60 * 60 * 24);

    switch (timeRange) {
        case 'today':
            return (
                then.getFullYear() === now.getFullYear() &&
                then.getMonth() === now.getMonth() &&
                then.getDate() === now.getDate()
            );
        case 'week':
            return diffDays <= 7;
        case 'month':
            return diffDays <= 30;
        default:
            return true;
    }
}

// quita tildes y pasa a minúsculas para búsqueda insensible a acentos
export function normalizeForSearch(str) {
    if (!str) return '';
    return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

export function searchNewsItems(items, { title = '', sourceId = '', timeRange = 'all' } = {}) {
    const titleQ = normalizeForSearch(title.trim());
    const sid = sourceId ? Number(sourceId) : null;

    return items.filter((n) => {
        if (titleQ && !normalizeForSearch(n.title).includes(titleQ)) return false;
        if (sid != null && n.sourceId !== sid) return false;
        if (!matchesTimeRange(n.publishedAt, timeRange)) return false;
        return true;
    });
}

// filtros del home aplicados en cliente (el api no filtra por fake/sentiment)
export function filterNewsItems(items, filter) {
    if (!filter || filter === 'all') return items;
    return items.filter((n) => {
        switch (filter) {
            case 'fake':
                return n.credibility === 'fake';
            case 'unreliable':
                return n.credibility === 'unreliable';
            case 'verified':
                return n.credibility === 'trusted';
            case 'negative':
                return n.sentimentLabel === 'disagree' || n.sentiment === 'disagree';
            case 'today': {
                if (!n.publishedAt) return false;
                const d = parseApiDate(n.publishedAt);
                const now = new Date();
                return (
                    d.getFullYear() === now.getFullYear() &&
                    d.getMonth() === now.getMonth() &&
                    d.getDate() === now.getDate()
                );
            }
            default:
                return true;
        }
    });
}

