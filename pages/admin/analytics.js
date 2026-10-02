import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import AnalyticsCharts from '../../components/admin/AnalyticsCharts';
import { getEngagementAnalytics, getParticipantEvents } from '../../services/api';
import { useAdminGuard } from '../../lib/useAdminGuard';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import {
    fetchEngagementByPeriod,
    getAvailableYears,
    getGroupByForPreset,
    getRangeForPreset,
} from '../../lib/analyticsPeriods';
import { formatUtcDateTimeForApi, parseLocalDateTime, toDatetimeLocalValue } from '../../lib/time';

const RANGE_PRESETS = [
    { value: 'lastWeek', labelKey: 'presetLastWeek' },
    { value: 'lastMonth', labelKey: 'presetLastMonth' },
    { value: 'last3Months', labelKey: 'presetLast3Months' },
    { value: 'year', labelKey: 'presetYear' },
];

function MetricCard({ label, value, hint }) {
    return (
        <div className="k-card p-5">
            <p className="text-sm text-[color:var(--color-ink-soft)] mb-1">{label}</p>
            <p className="text-2xl font-extrabold">{value ?? '—'}</p>
            {hint && <p className="text-xs text-[color:var(--color-ink-mute)] mt-1">{hint}</p>}
        </div>
    );
}

function formatNumber(value, decimals = 0) {
    if (value == null || Number.isNaN(Number(value))) return '—';
    return Number(value).toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
}

function formatDuration(seconds) {
    if (seconds == null || Number.isNaN(Number(seconds))) return '—';
    const total = Math.round(Number(seconds));
    if (total < 60) return `${total}s`;
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

function csvCell(value) {
    const text = value == null ? '' : String(value);
    return `"${text.replaceAll('"', '""')}"`;
}

function downloadParticipantsCsv(participants) {
    const columns = [
        'participantCode', 'firstActiveAt', 'lastActiveAt', 'totalSessions',
        'totalAppTimeSec', 'totalViews', 'totalReadingTimeSec',
        'totalDetailClicks', 'totalClicks', 'positiveReactions',
        'negativeReactions', 'totalFavorites',
    ];
    const rows = [columns, ...participants.map((item) => columns.map((key) => item[key]))];
    const csv = rows.map((row) => row.map(csvCell).join(',')).join('\n');
    const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `kenta-telemetria-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
}

export default function AdminAnalyticsPage() {
    const { t, locale } = useI18n();
    const { ready } = useAdminGuard();
    const { getUserId } = useAuth();

    const currentYear = new Date().getFullYear();
    const [rangePreset, setRangePreset] = useState('lastWeek');
    const [selectedYear, setSelectedYear] = useState(String(currentYear));
    const [groupBy, setGroupBy] = useState(() => getGroupByForPreset('lastWeek'));
    const [fromLocal, setFromLocal] = useState('');
    const [toLocal, setToLocal] = useState('');
    const [data, setData] = useState(null);
    const [byPeriod, setByPeriod] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [selectedParticipant, setSelectedParticipant] = useState(null);
    const [participantEvents, setParticipantEvents] = useState([]);
    const [eventsLoading, setEventsLoading] = useState(false);

    const rangeOptions = RANGE_PRESETS.map((opt) => ({
        value: opt.value,
        label: t(`admin.analytics.${opt.labelKey}`),
    }));

    const yearOptions = getAvailableYears(5).map((year) => ({
        value: String(year),
        label: String(year),
    }));

    const applyRangePreset = useCallback((preset, year) => {
        const { from, to } = getRangeForPreset(preset, Number(year));
        setFromLocal(toDatetimeLocalValue(from));
        setToLocal(toDatetimeLocalValue(to));
        setGroupBy(getGroupByForPreset(preset));
    }, []);

    const handleRangePresetChange = (preset) => {
        setRangePreset(preset);
        applyRangePreset(preset, selectedYear);
    };

    const handleYearChange = (year) => {
        setSelectedYear(year);
        applyRangePreset('year', year);
    };

    const loadAnalytics = useCallback(async () => {
        if (!fromLocal || !toLocal) return;

        setLoading(true);
        setError(null);
        try {
            const from = parseLocalDateTime(fromLocal);
            const to = parseLocalDateTime(toLocal);
            to.setSeconds(59);
            const fromDate = formatUtcDateTimeForApi(from);
            const toDate = formatUtcDateTimeForApi(to);
            const userId = getUserId();

            const result = await getEngagementAnalytics({ fromDate, toDate, userId });
            setData(result);

            try {
                const periodData = await fetchEngagementByPeriod({
                    from,
                    to,
                    groupBy,
                    locale,
                    userId,
                    fetchAnalytics: getEngagementAnalytics,
                });
                setByPeriod(periodData);
            } catch {
                setByPeriod([]);
            }
        } catch (err) {
            setData(null);
            setByPeriod([]);
            setError(err?.message);
        } finally {
            setLoading(false);
        }
    }, [fromLocal, toLocal, groupBy, locale, getUserId]);

    const loadParticipantEvents = async (participant) => {
        setSelectedParticipant(participant);
        setEventsLoading(true);
        try {
            const from = formatUtcDateTimeForApi(parseLocalDateTime(fromLocal));
            const toValue = parseLocalDateTime(toLocal);
            toValue.setSeconds(59);
            const result = await getParticipantEvents({
                participantId: participant.userId,
                fromDate: from,
                toDate: formatUtcDateTimeForApi(toValue),
                userId: getUserId(),
            });
            setParticipantEvents(result?.events || []);
        } catch (err) {
            setError(err?.message);
            setParticipantEvents([]);
        } finally {
            setEventsLoading(false);
        }
    };

    useEffect(() => {
        applyRangePreset('lastWeek', String(currentYear));
    }, [applyRangePreset, currentYear]);

    useEffect(() => {
        if (!ready || !fromLocal || !toLocal) return;
        loadAnalytics();

        const onVisible = () => {
            if (document.visibilityState === 'visible') loadAnalytics();
        };
        document.addEventListener('visibilitychange', onVisible);
        window.addEventListener('focus', loadAnalytics);
        return () => {
            document.removeEventListener('visibilitychange', onVisible);
            window.removeEventListener('focus', loadAnalytics);
        };
    }, [ready, fromLocal, toLocal, groupBy, loadAnalytics]);

    if (!ready) return null;

    const summary = data?.summary;
    const participants = data?.participants || [];
    const byNews = [...(data?.byNews || [])].sort(
        (a, b) => (b.totalDetailClicks + b.totalViews) - (a.totalDetailClicks + a.totalViews)
    ).slice(0, 10);

    return (
        <Layout>
            <Head>
                <title>{t('admin.analytics.title')} — Kenta</title>
            </Head>

            <h1 className="text-3xl font-extrabold mb-2">{t('admin.analytics.title')}</h1>
            <p className="text-[color:var(--color-ink-soft)] mb-6">{t('admin.analytics.subtitle')}</p>

            <section className="k-card p-3 mb-5 flex flex-wrap items-end gap-3">
                <Select
                    label={t('admin.analytics.rangePreset')}
                    value={rangePreset}
                    onChange={(e) => handleRangePresetChange(e.target.value)}
                    options={rangeOptions}
                    className="min-w-[160px] flex-1 sm:flex-none sm:max-w-[200px]"
                />
                {rangePreset === 'year' && (
                    <Select
                        label={t('admin.analytics.selectedYear')}
                        value={selectedYear}
                        onChange={(e) => handleYearChange(e.target.value)}
                        options={yearOptions}
                        className="min-w-[120px] flex-1 sm:flex-none sm:max-w-[140px]"
                    />
                )}
                <Button size="sm" disabled={loading} onClick={loadAnalytics} className="shrink-0">
                    {loading ? t('admin.analytics.loading') : t('admin.analytics.apply')}
                </Button>
                <Button variant="outline" size="sm" disabled={!participants.length} onClick={() => downloadParticipantsCsv(participants)} className="shrink-0">
                    {t('admin.analytics.exportCsv')}
                </Button>
            </section>

            {error && <p className="text-danger text-sm mb-6">{error}</p>}

            {summary && (
                <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
                        <MetricCard label={t('admin.analytics.uniqueUsers')} value={formatNumber(summary.uniqueUsers)} />
                        <MetricCard label={t('admin.analytics.totalSessions')} value={formatNumber(summary.totalSessions)} />
                        <MetricCard label={t('admin.analytics.totalAppTime')} value={formatDuration(summary.totalAppTimeSec)} />
                        <MetricCard label={t('admin.analytics.avgSession')} value={formatDuration(summary.averageSessionSec)} />
                        <MetricCard label={t('admin.analytics.totalViews')} value={formatNumber(summary.totalViews)} />
                        <MetricCard label={t('admin.analytics.totalClicks')} value={formatNumber(summary.totalClicks)} />
                        <MetricCard
                            label={t('admin.analytics.totalDetailClicks')}
                            value={formatNumber(summary.totalDetailClicks)}
                        />
                        <MetricCard
                            label={t('admin.analytics.avgTimeSpent')}
                            value={formatDuration(summary.averageTimeSpentSec)}
                        />
                        <MetricCard label={t('admin.analytics.totalReadingTime')} value={formatDuration(summary.totalReadingTimeSec)} />
                        <MetricCard label={t('admin.analytics.reactions')} value={`${formatNumber(summary.positiveReactions)} / ${formatNumber(summary.negativeReactions)}`} hint={t('admin.analytics.reactionsHint')} />
                        <MetricCard label={t('admin.analytics.favorites')} value={formatNumber(summary.totalFavorites)} />
                    </div>

                    <AnalyticsCharts byPeriod={byPeriod} />

                    <section className="k-card mb-6 overflow-hidden">
                        <div className="border-b border-[color:var(--color-border)] px-5 py-4"><h2 className="font-bold">{t('admin.analytics.participants')}</h2><p className="mt-1 text-xs text-[color:var(--color-ink-mute)]">{t('admin.analytics.participantsHint')}</p></div>
                        <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-sm"><thead className="bg-[color:var(--color-surface-soft)] text-left text-xs"><tr><th className="p-3">{t('admin.analytics.participant')}</th><th className="p-3">{t('admin.analytics.lastActive')}</th><th className="p-3">{t('admin.analytics.totalSessions')}</th><th className="p-3">{t('admin.analytics.totalAppTime')}</th><th className="p-3">{t('admin.analytics.totalViews')}</th><th className="p-3">{t('admin.analytics.totalDetailClicks')}</th><th className="p-3">{t('admin.analytics.totalClicks')}</th><th className="p-3">{t('admin.analytics.reactions')}</th><th className="p-3">{t('admin.analytics.favorites')}</th><th className="p-3"><span className="sr-only">{t('admin.analytics.viewActivity')}</span></th></tr></thead><tbody>{participants.map((item) => <tr key={item.participantCode} className="border-t border-[color:var(--color-border)]"><td className="p-3 font-bold">{item.participantCode}</td><td className="p-3">{item.lastActiveAt ? new Date(`${item.lastActiveAt}Z`).toLocaleString() : '—'}</td><td className="p-3">{formatNumber(item.totalSessions)}</td><td className="p-3">{formatDuration(item.totalAppTimeSec)}</td><td className="p-3">{formatNumber(item.totalViews)}</td><td className="p-3">{formatNumber(item.totalDetailClicks)}</td><td className="p-3">{formatNumber(item.totalClicks)}</td><td className="p-3">{formatNumber(item.positiveReactions)} / {formatNumber(item.negativeReactions)}</td><td className="p-3">{formatNumber(item.totalFavorites)}</td><td className="p-3"><Button variant="ghost" size="sm" onClick={() => loadParticipantEvents(item)}>{t('admin.analytics.viewActivity')}</Button></td></tr>)}</tbody></table></div>
                    </section>

                    {selectedParticipant && <section className="k-card mb-6 overflow-hidden"><div className="flex items-center justify-between border-b border-[color:var(--color-border)] px-5 py-4"><h2 className="font-bold">{t('admin.analytics.activityOf', { code: selectedParticipant.participantCode })}</h2><Button variant="ghost" size="sm" onClick={() => { setSelectedParticipant(null); setParticipantEvents([]); }}>{t('common.close')}</Button></div>{eventsLoading ? <p className="p-5 text-sm text-[color:var(--color-ink-soft)]">{t('common.loading')}</p> : <div className="max-h-[28rem] overflow-auto"><table className="w-full min-w-[620px] text-sm"><thead className="sticky top-0 bg-[color:var(--color-surface-soft)] text-left text-xs"><tr><th className="p-3">{t('admin.analytics.dateTime')}</th><th className="p-3">{t('admin.analytics.event')}</th><th className="p-3">{t('admin.analytics.news')}</th><th className="p-3">{t('admin.analytics.duration')}</th><th className="p-3">{t('admin.analytics.value')}</th></tr></thead><tbody>{participantEvents.map((event, index) => <tr key={`${event.occurredAt}-${event.type}-${index}`} className="border-t border-[color:var(--color-border)]"><td className="p-3">{new Date(`${event.occurredAt}Z`).toLocaleString()}</td><td className="p-3">{t(`admin.analytics.eventTypes.${event.type}`)}</td><td className="p-3">{event.newsId ? `#${event.newsId}` : '—'}</td><td className="p-3">{event.durationSec == null ? '—' : formatDuration(event.durationSec)}</td><td className="p-3">{event.value == null ? '—' : event.value}</td></tr>)}</tbody></table>{!participantEvents.length && <p className="p-5 text-sm text-[color:var(--color-ink-soft)]">{t('admin.noItems')}</p>}</div>}</section>}

                    <section className="k-card mb-6 overflow-hidden">
                        <div className="border-b border-[color:var(--color-border)] px-5 py-4"><h2 className="font-bold">{t('admin.analytics.topNews')}</h2></div>
                        <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-sm"><thead className="bg-[color:var(--color-surface-soft)] text-left text-xs"><tr><th className="p-3">{t('admin.analytics.news')}</th><th className="p-3">{t('admin.analytics.totalViews')}</th><th className="p-3">{t('admin.analytics.totalDetailClicks')}</th><th className="p-3">{t('admin.analytics.totalClicks')}</th><th className="p-3">{t('admin.analytics.avgTimeSpent')}</th><th className="p-3">{t('admin.analytics.reactions')}</th></tr></thead><tbody>{byNews.map((item) => <tr key={item.newsId} className="border-t border-[color:var(--color-border)]"><td className="max-w-md p-3"><span className="font-semibold">#{item.newsId}</span> {item.title || ''}</td><td className="p-3">{formatNumber(item.totalViews)}</td><td className="p-3">{formatNumber(item.totalDetailClicks)}</td><td className="p-3">{formatNumber(item.totalClicks)}</td><td className="p-3">{formatDuration(item.averageTimeSpentSec)}</td><td className="p-3">{formatNumber(item.positiveReactions)} / {formatNumber(item.negativeReactions)}</td></tr>)}</tbody></table></div>
                    </section>
                </>
            )}
        </Layout>
    );
}
