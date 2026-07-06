// barra de búsqueda del feed — título, fuente y rango de tiempo
import { useMemo } from 'react';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { useI18n } from '../../context/I18nContext';

const TIME_OPTIONS = [
    { id: 'all', key: 'home.search.timeAll' },
    { id: 'today', key: 'home.search.timeToday' },
    { id: 'week', key: 'home.search.timeWeek' },
    { id: 'month', key: 'home.search.timeMonth' },
];

export default function NewsSearchBar({ value, onChange, onClear, hasActiveFilters, sources = [] }) {
    const { t } = useI18n();

    const update = (key) => (e) => onChange({ ...value, [key]: e.target.value });

    const sourceOptions = useMemo(
        () => [
            { value: '', label: t('home.search.sourceAll') },
            ...sources.map((s) => ({ value: String(s.sourceId), label: s.name })),
        ],
        [sources, t]
    );

    const timeOptions = useMemo(
        () => TIME_OPTIONS.map((opt) => ({ value: opt.id, label: t(opt.key) })),
        [t]
    );

    return (
        <section className="k-card p-4 md:p-5 mb-6 flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <Input
                    label={t('home.search.title')}
                    name="searchTitle"
                    placeholder={t('home.search.titlePlaceholder')}
                    value={value.title}
                    onChange={update('title')}
                />
                <Select
                    label={t('home.search.source')}
                    name="searchSource"
                    value={value.sourceId}
                    onChange={update('sourceId')}
                    options={sourceOptions}
                />
                <Select
                    label={t('home.search.time')}
                    name="searchTime"
                    value={value.timeRange}
                    onChange={update('timeRange')}
                    options={timeOptions}
                />
            </div>
            {hasActiveFilters && (
                <div className="flex justify-end">
                    <Button type="button" variant="outline" size="sm" onClick={onClear}>
                        {t('home.search.clear')}
                    </Button>
                </div>
            )}
        </section>
    );
}
