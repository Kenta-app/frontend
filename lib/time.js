function pad2(n) {
    return String(n).padStart(2, '0');
}

export function parseLocalDateTime(value) {
    if (value instanceof Date) return new Date(value.getTime());
    if (!value) return new Date(NaN);
    const [datePart, timePart = '00:00:00'] = String(value).split('T');
    const [year, month, day] = datePart.split('-').map(Number);
    const [hours = 0, minutes = 0, seconds = 0] = timePart.split(':').map(Number);
    return new Date(year, month - 1, day, hours, minutes, seconds || 0);
}

export function formatDateTimeForApi(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

// analytics: UTC para no perder eventos de la noche (UTC-5 vs servidor en UTC)
export function formatUtcDateTimeForApi(date) {
    return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}T${pad2(date.getUTCHours())}:${pad2(date.getUTCMinutes())}:${pad2(date.getUTCSeconds())}`;
}

export function toDatetimeLocalValue(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

// El backend almacena las fechas en UTC, pero algunas respuestas omiten el
// sufijo `Z`. Sin él, el navegador las interpreta como hora local y una fecha
// reciente puede quedar artificialmente en el futuro.
export function parseApiDate(value) {
    if (!value) return new Date(NaN);
    const raw = String(value);
    const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);
    return new Date(hasTimezone ? raw : `${raw}Z`);
}

export function defaultAnalyticsFromDate() {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    d.setHours(0, 0, 0, 0);
    return d;
}

export function defaultAnalyticsToDate() {
    return new Date();
}

export function publishedAtToRelative(isoString) {
    if (!isoString) return { value: 0, unit: 'now' };
    const then = parseApiDate(isoString);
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
