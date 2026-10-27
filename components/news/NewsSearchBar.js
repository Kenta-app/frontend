import { useMemo, useState } from 'react';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Toggle from '../ui/Toggle';
import { useI18n } from '../../context/I18nContext';

const TIME_OPTIONS = [
    { id: 'all', key: 'home.search.timeAll' },
    { id: 'today', key: 'home.search.timeToday' },
    { id: 'week', key: 'home.search.timeWeek' },
    { id: 'month', key: 'home.search.timeMonth' },
];

export default function NewsSearchBar({ value, onChange, onClear, hasActiveFilters, sources = [], viewMode = 'list', onViewModeChange }) {
    const { t } = useI18n();
    const [filtersOpen, setFiltersOpen] = useState(false);
    const update = (key) => (e) => onChange({ ...value, [key]: e.target.value });
    const secondaryFilterCount = Number(Boolean(value.sourceId)) + Number(value.timeRange !== 'all') + Number(Boolean(value.showHighRisk));
    const sourceOptions = useMemo(() => [
        { value: '', label: t('home.search.sourceAll') },
        ...sources.map((s) => ({ value: String(s.sourceId), label: s.name })),
    ], [sources, t]);
    const timeOptions = useMemo(() => TIME_OPTIONS.map((opt) => ({ value: opt.id, label: t(opt.key) })), [t]);

    return (
        <section className="k-card mb-6 p-3 md:p-4" aria-label={t('home.search.filtersLabel')}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative min-w-0 flex-1">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[color:var(--color-ink-mute)]" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4" strokeLinecap="round"/></svg>
                    <input type="search" name="searchTitle" aria-label={t('home.search.title')} placeholder={t('home.search.titlePlaceholder')} value={value.title} onChange={update('title')} className="k-input min-h-11 py-2.5 pl-10 pr-4" />
                </div>
                <div className="flex items-center gap-2">
                    <Button type="button" variant={filtersOpen || secondaryFilterCount ? 'secondary' : 'outline'} size="md" className="min-w-[7rem] shrink-0" onClick={() => setFiltersOpen((open) => !open)} aria-expanded={filtersOpen}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true"><path d="M4 6h16M7 12h10m-7 6h4" strokeLinecap="round"/></svg>
                        {t('home.search.filters')}
                        {secondaryFilterCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-[10px] font-bold text-white">{secondaryFilterCount}</span>}
                    </Button>
                    <div className="flex rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-bg)] p-1" aria-label={t('home.search.viewLabel')}>
                        <button type="button" onClick={() => onViewModeChange?.('list')} aria-label={t('home.search.listView')} aria-pressed={viewMode === 'list'} className={`grid h-8 w-8 place-items-center rounded-lg transition ${viewMode === 'list' ? 'bg-[color:var(--color-surface)] text-primary shadow-sm' : 'text-[color:var(--color-ink-mute)] hover:text-[color:var(--color-ink)]'}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" strokeLinecap="round"/></svg></button>
                        <button type="button" onClick={() => onViewModeChange?.('grid')} aria-label={t('home.search.gridView')} aria-pressed={viewMode === 'grid'} className={`grid h-8 w-8 place-items-center rounded-lg transition ${viewMode === 'grid' ? 'bg-[color:var(--color-surface)] text-primary shadow-sm' : 'text-[color:var(--color-ink-mute)] hover:text-[color:var(--color-ink)]'}`}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></svg></button>
                    </div>
                </div>
            </div>
            {filtersOpen && (
                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[color:var(--color-border)] pt-4 sm:grid-cols-2 md:grid-cols-[1fr_1fr_auto_auto] md:items-end">
                    <Select label={t('home.search.source')} name="searchSource" value={value.sourceId} onChange={update('sourceId')} options={sourceOptions} />
                    <Select label={t('home.search.time')} name="searchTime" value={value.timeRange} onChange={update('timeRange')} options={timeOptions} />
                    <div className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-[color:var(--color-border)] bg-[color:var(--color-bg)] px-3 py-2">
                        <span className="max-w-[10rem] text-xs font-semibold text-[color:var(--color-ink-soft)]">{t('home.search.showHighRisk')}</span>
                        <Toggle checked={Boolean(value.showHighRisk)} onChange={(checked) => onChange({ ...value, showHighRisk: checked })} ariaLabel={t('home.search.showHighRisk')} />
                    </div>
                    {hasActiveFilters && <Button type="button" variant="ghost" size="md" onClick={onClear}>{t('home.search.clear')}</Button>}
                </div>
            )}
        </section>
    );
}
