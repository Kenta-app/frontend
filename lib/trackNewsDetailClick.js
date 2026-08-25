import { postDetailClick } from '../services/api';
import { canTrackInteractions } from './mappers/user';

export function trackNewsDetailClick(newsId, user) {
    if (!canTrackInteractions(user) || newsId == null) return;
    const id = Number(newsId);
    if (!Number.isFinite(id)) return;
    postDetailClick({ newsId: id, userId: user.userId ?? user.id }).catch(() => {});
}
