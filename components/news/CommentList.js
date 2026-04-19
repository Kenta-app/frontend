import Avatar from '../ui/Avatar';
import { useI18n } from '../../context/I18nContext';
import { formatRelativeTime } from '../../lib/time';

export default function CommentList({ comments }) {
    const i18n = useI18n();
    const { t } = i18n;
    return (
        <ul className="flex flex-col gap-4">
            {comments.map((c) => (
                <li
                    key={c.id}
                    className="k-card p-4 md:p-5 flex gap-3"
                >
                    <Avatar initials={c.initials} size="md" />
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-semibold text-sm">{c.author}</span>
                            <span className="text-xs text-[color:var(--color-ink-mute)]">
                                {formatRelativeTime(c.time, i18n)}
                            </span>
                        </div>
                        <p className="text-sm text-[color:var(--color-ink-soft)] leading-relaxed mb-2">
                            {c.body}
                        </p>
                        <div className="flex items-center gap-4 text-xs text-[color:var(--color-ink-mute)]">
                            <button type="button" className="hover:text-primary transition">
                                👍 {c.likes}
                            </button>
                            <button type="button" className="hover:text-primary transition">
                                {t('common.reply')}
                            </button>
                        </div>
                    </div>
                </li>
            ))}
        </ul>
    );
}
