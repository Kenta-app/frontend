import {
    Bar,
    BarChart,
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { useI18n } from '../../context/I18nContext';

function ChartTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div className="k-card px-3 py-2 text-xs shadow-md">
            <p className="font-semibold mb-1">{label}</p>
            {payload.map((entry) => (
                <p key={entry.dataKey} style={{ color: entry.color }}>
                    {entry.name}: {entry.value?.toLocaleString()}
                </p>
            ))}
        </div>
    );
}

export default function AnalyticsCharts({ byPeriod = [] }) {
    const { t } = useI18n();

    const hasPeriodData = byPeriod.length > 0;

    return (
        <div className="grid grid-cols-1 gap-4 mb-6">
            <section className="k-card p-4">
                <h2 className="font-bold text-sm mb-4">{t('admin.analytics.chartOverTime')}</h2>
                {hasPeriodData ? (
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={byPeriod} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                            <XAxis
                                dataKey="label"
                                tick={{ fontSize: 10, fill: 'var(--color-ink-soft)' }}
                                interval={0}
                                angle={byPeriod.length > 6 ? -20 : 0}
                                textAnchor={byPeriod.length > 6 ? 'end' : 'middle'}
                                height={byPeriod.length > 6 ? 64 : 32}
                            />
                            <YAxis tick={{ fontSize: 11, fill: 'var(--color-ink-soft)' }} width={40} />
                            <Tooltip content={<ChartTooltip />} />
                            <Legend wrapperStyle={{ fontSize: 12 }} />
                            <Bar
                                dataKey="totalViews"
                                name={t('admin.analytics.totalViews')}
                                fill="#6B5BDB"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={28}
                            />
                            <Bar
                                dataKey="totalClicks"
                                name={t('admin.analytics.totalClicks')}
                                fill="#9384DC"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={28}
                            />
                            <Bar
                                dataKey="totalDetailClicks"
                                name={t('admin.analytics.totalDetailClicks')}
                                fill="#5A49C4"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={28}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <p className="text-sm text-[color:var(--color-ink-soft)]">{t('admin.noItems')}</p>
                )}
            </section>

            {hasPeriodData && (
                <section className="k-card p-4">
                    <h2 className="font-bold text-sm mb-4">{t('admin.analytics.chartTrend')}</h2>
                    <ResponsiveContainer width="100%" height={240}>
                        <LineChart data={byPeriod} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                            <XAxis
                                dataKey="label"
                                tick={{ fontSize: 10, fill: 'var(--color-ink-soft)' }}
                                interval="preserveStartEnd"
                            />
                            <YAxis tick={{ fontSize: 11, fill: 'var(--color-ink-soft)' }} width={40} />
                            <Tooltip content={<ChartTooltip />} />
                            <Legend wrapperStyle={{ fontSize: 12 }} />
                            <Line
                                type="monotone"
                                dataKey="totalViews"
                                name={t('admin.analytics.totalViews')}
                                stroke="#6B5BDB"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                            />
                            <Line
                                type="monotone"
                                dataKey="totalClicks"
                                name={t('admin.analytics.totalClicks')}
                                stroke="#9384DC"
                                strokeWidth={2}
                                dot={{ r: 3 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </section>
            )}
        </div>
    );
}
