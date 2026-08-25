import { useCallback, useEffect, useState } from 'react';
import Head from 'next/head';
import Layout from '../../components/layout/Layout';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import AnalyticsCharts from '../../components/admin/AnalyticsCharts';
import { getEngagementAnalytics } from '../../services/api';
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
            </section>

            {error && <p className="text-danger text-sm mb-6">{error}</p>}

            {summary && (
                <>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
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
                    </div>

                    <AnalyticsCharts byPeriod={byPeriod} />
                </>
            )}
        </Layout>
    );
}
