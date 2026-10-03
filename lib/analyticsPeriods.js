const MAX_BUCKETS = 24;

function startOfWeek(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

function endOfWeek(date) {
    const d = startOfWeek(date);
    d.setDate(d.getDate() + 6);
    d.setHours(23, 59, 59, 999);
    return d;
}

function formatMonthLabel(date, locale) {
    return new Intl.DateTimeFormat(locale, { month: 'short', year: 'numeric' }).format(date);
}

function formatWeekLabel(start, locale) {
    const end = endOfWeek(start);
    const fmt = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' });
    return `${fmt.format(start)} – ${fmt.format(end)}`;
}

function formatDayLabel(date, locale) {
    return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(date);
}

export function getPeriodBuckets(from, to, groupBy, locale = 'es') {
    const start = new Date(from);
    const end = new Date(to);
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);

    const buckets = [];

    if (groupBy === 'year') {
        for (let y = start.getFullYear(); y <= end.getFullYear(); y += 1) {
            const bucketStart = new Date(Math.max(start.getTime(), new Date(y, 0, 1).getTime()));
            const bucketEnd = new Date(Math.min(end.getTime(), new Date(y, 11, 31, 23, 59, 59).getTime()));
            buckets.push({
                start: bucketStart,
                end: bucketEnd,
                label: String(y),
            });
        }
    } else if (groupBy === 'month') {
        let cursor = new Date(start.getFullYear(), start.getMonth(), 1);
        while (cursor <= end) {
            const bucketStart = new Date(Math.max(start.getTime(), cursor.getTime()));
            const monthEnd = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0, 23, 59, 59);
            const bucketEnd = new Date(Math.min(end.getTime(), monthEnd.getTime()));
            buckets.push({
                start: bucketStart,
                end: bucketEnd,
                label: formatMonthLabel(cursor, locale),
            });
            cursor = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1);
        }
    } else if (groupBy === 'day') {
        const cursor = new Date(start);
        cursor.setHours(0, 0, 0, 0);
        while (cursor <= end) {
            const bucketStart = new Date(cursor);
            const bucketEnd = new Date(cursor);
            bucketEnd.setHours(23, 59, 59, 999);
            buckets.push({
                start: bucketStart,
                end: bucketEnd,
                label: formatDayLabel(cursor, locale),
            });
            cursor.setDate(cursor.getDate() + 1);
        }
    } else {
        let cursor = startOfWeek(start);
        while (cursor <= end) {
            const bucketStart = new Date(Math.max(start.getTime(), cursor.getTime()));
            const bucketEnd = new Date(Math.min(end.getTime(), endOfWeek(cursor).getTime()));
            buckets.push({
                start: bucketStart,
                end: bucketEnd,
                label: formatWeekLabel(cursor, locale),
            });
            cursor = new Date(cursor);
            cursor.setDate(cursor.getDate() + 7);
        }
    }

    if (buckets.length > MAX_BUCKETS) {
        return buckets.slice(buckets.length - MAX_BUCKETS);
    }

    return buckets;
}

export function getRangeForPreset(preset, year = new Date().getFullYear()) {
    const now = new Date();
    let from = new Date();
    let to = new Date();

    if (preset === 'lastWeek') {
        from.setDate(now.getDate() - 6);
    } else if (preset === 'lastMonth') {
        from.setDate(now.getDate() - 29);
    } else if (preset === 'last3Months') {
        from.setMonth(now.getMonth() - 3);
    } else if (preset === 'year') {
        from = new Date(year, 0, 1, 0, 0, 0, 0);
        to = new Date(year, 11, 31, 23, 59, 59, 999);
        if (year === now.getFullYear()) {
            to = new Date(now);
            to.setHours(23, 59, 59, 999);
        }
    }

    from.setHours(0, 0, 0, 0);
    if (preset !== 'year') {
        to = new Date(now);
        to.setHours(23, 59, 59, 999);
    }

    return { from, to };
}

export function getGroupByForPreset(preset) {
    if (preset === 'lastWeek') return 'day';
    if (preset === 'lastMonth') return 'week';
    return 'month';
}

export function getAvailableYears(count = 5) {
    const current = new Date().getFullYear();
    return Array.from({ length: count }, (_, i) => current - i);
}

export function getDefaultRangeForGroupBy(groupBy) {
    const to = new Date();
    to.setHours(23, 59, 59, 999);
    const from = new Date();

    if (groupBy === 'year') {
        from.setFullYear(from.getFullYear() - 2);
    } else if (groupBy === 'month') {
        from.setMonth(from.getMonth() - 11);
    } else {
        from.setDate(from.getDate() - 56);
    }

    from.setHours(0, 0, 0, 0);
    return { from, to };
}

export function aggregateTimelineByPeriod({ timeline = [], from, to, groupBy, locale }) {
    const buckets = getPeriodBuckets(from, to, groupBy, locale);
    if (!buckets.length) return [];
    const output = buckets.map((bucket) => ({
        ...bucket,
        label: bucket.label,
        totalViews: 0,
        totalClicks: 0,
        totalDetailClicks: 0,
        totalRelatedClicks: 0,
    }));
    for (const point of timeline) {
        const [year, month, day] = String(point.date || '').split('-').map(Number);
        if (!year || !month || !day) continue;
        const pointDate = new Date(year, month - 1, day, 12, 0, 0);
        const bucket = output.find((item) => pointDate >= item.start && pointDate <= item.end);
        if (!bucket) continue;
        bucket.totalViews += Number(point.views || 0);
        bucket.totalClicks += Number(point.originalClicks || 0);
        bucket.totalDetailClicks += Number(point.detailClicks || 0);
        bucket.totalRelatedClicks += Number(point.relatedClicks || 0);
    }
    return output.map(({ start, end, ...item }) => item);
}
