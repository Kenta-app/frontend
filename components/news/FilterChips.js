import clsx from 'clsx';
import { useI18n } from '../../context/I18nContext';

const FILTERS = [
    { id: 'all', key: 'home.filters.all' },
    { id: 'fake', key: 'home.filters.fake' },
    { id: 'unreliable', key: 'home.filters.unreliable' },
    { id: 'verified', key: 'home.filters.verified' },
    { id: 'negative', key: 'home.filters.negative' },
    { id: 'today', key: 'home.filters.today' },
];

export default function FilterChips({ value, onChange }) {
    const { t } = useI18n();
    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[color:var(--color-ink-soft)] mr-1">
                {t('home.filter')}:
            </span>
            {FILTERS.map((f) => {
                const active = value === f.id;
                return (
                    <button
                        key={f.id}
                        type="button"
                        onClick={() => onChange(f.id)}
                        className={clsx(
                            'px-4 py-2 rounded-full text-sm font-medium transition border',
                            active
                                ? 'bg-primary text-white border-primary'
                                : 'bg-[color:var(--color-surface)] text-[color:var(--color-ink)] border-[color:var(--color-border)] hover:border-primary hover:text-primary'
                        )}
                    >
                        {t(f.key)}
                    </button>
                );
            })}
        </div>
    );
}
