import { NEWS, SAVED_NEWS } from '../mocks/news';
import { COMMENTS, DEFAULT_COMMENTS } from '../mocks/comments';
import { DEMO_USER } from '../mocks/user';

const delay = (ms = 200) => new Promise((r) => setTimeout(r, ms));

export async function getNews({ filter } = {}) {
    await delay(120);
    if (!filter || filter === 'all') return NEWS;
    if (filter === 'fake') return NEWS.filter((n) => n.credibility === 'fake');
    if (filter === 'unreliable') return NEWS.filter((n) => n.credibility === 'unreliable');
    if (filter === 'verified') return NEWS.filter((n) => n.credibility === 'trusted');
    if (filter === 'negative') return NEWS.filter((n) => n.sentiment === 'negative');
    if (filter === 'today') return NEWS.filter((n) => n.time.unit === 'hours');
    return NEWS;
}

export async function getNewsById(id) {
    await delay(120);
    return NEWS.find((n) => n.id === String(id)) || null;
}

export async function getComments(newsId) {
    await delay(120);
    return COMMENTS[String(newsId)] || DEFAULT_COMMENTS;
}

export async function addComment(newsId, body) {
    await delay(150);
    return {
        id: `c-${Date.now()}`,
        author: 'Tú',
        initials: 'TU',
        time: { value: 0, unit: 'now' },
        body,
        likes: 0,
    };
}

export async function getSavedNews() {
    await delay(120);
    return SAVED_NEWS;
}

export async function deleteSavedNews(id) {
    await delay(100);
    return { ok: true, id };
}

export async function apiLogin({ email }) {
    await delay(250);
    return { ...DEMO_USER, email: email || DEMO_USER.email };
}

export async function apiRegister({ firstName, lastName, email }) {
    await delay(300);
    return {
        ...DEMO_USER,
        firstName: firstName || DEMO_USER.firstName,
        lastName: lastName || DEMO_USER.lastName,
        email: email || DEMO_USER.email,
        initials: `${(firstName || 'J')[0]}${(lastName || 'P')[0]}`.toUpperCase(),
        savedCount: 0,
    };
}

export async function apiUpdateProfile(data) {
    await delay(200);
    return { ...data };
}
