export function publishedAtToRelative(isoString) {
    if (!isoString) return { value: 0, unit: 'now' };
    const then = new Date(isoString);
    const now = new Date();
    const diffMs = Math.max(0, now - then);
    const minutes = Math.floor(diffMs / 60000);
    if (minutes < 1) return { value: 0, unit: 'now' };
    if (minutes < 60) return { value: minutes, unit: 'minutes' };
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return { value: hours, unit: hours === 1 ? 'hour' : 'hours' };
    const days = Math.floor(hours / 24);
    if (days < 7) return { value: days, unit: 'days' };
    const weeks = Math.floor(days / 7);
    return { value: weeks, unit: weeks === 1 ? 'week' : 'weeks' };
}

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
