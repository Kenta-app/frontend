export function formatRelativeTime(t, i18n) {
    if (!t) return '';
    const { value, unit } = t;
    const k = (key, vars) => i18n.t(key, vars);
    switch (unit) {
        case 'minutes':
            return k('time.minutesAgo', { n: value });
        case 'hour':
            return k('time.hourAgo');
        case 'hours':
            return k('time.hoursAgo', { n: value });
        case 'days':
            return k('time.daysAgo', { n: value });
        case 'week':
            return k('time.weekAgo');
        case 'weeks':
            return k('time.weeksAgo', { n: value });
        case 'now':
        default:
            return k('time.minutesAgo', { n: 0 });
    }
}
