import { postDetailClick } from '../services/api';

export function trackNewsDetailClick(newsId, userId) {
    if (!userId || newsId == null) return;
    postDetailClick({ newsId: Number(newsId), userId }).catch(() => {});
}
