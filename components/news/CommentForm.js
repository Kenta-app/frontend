import { useState } from 'react';
import Button from '../ui/Button';
import { useI18n } from '../../context/I18nContext';

const MAX = 500;

export default function CommentForm({ onSubmit }) {
    const { t } = useI18n();
    const [value, setValue] = useState('');
    const canPublish = value.trim().length > 0 && value.length <= MAX;

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!canPublish) return;
        await onSubmit?.(value.trim());
        setValue('');
    };

    return (
        <form onSubmit={handleSubmit} className="k-card p-4 md:p-5">
            <label className="k-label mb-2 block">{t('detail.yourComment')}</label>
            <textarea
                value={value}
                onChange={(e) => setValue(e.target.value.slice(0, MAX))}
                placeholder={t('detail.commentPlaceholder')}
                rows={4}
                className="k-input resize-none"
            />
            <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-[color:var(--color-ink-mute)]">
                    {value.length}/{MAX}
                </span>
                <Button type="submit" disabled={!canPublish} size="sm">
                    {t('common.publish')}
                </Button>
            </div>
        </form>
    );
}
