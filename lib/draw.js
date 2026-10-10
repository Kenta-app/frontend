export const DRAW = {
    id: 'sorteo-kenta-2026-10-10',
    // Reinicia los registros locales creados antes de exigir confirmación.
    storageId: 'sorteo-kenta-2026-10-10-v2',
    // Cambia esta fecha (AAAA-MM-DD) para programar un nuevo sorteo.
    date: process.env.NEXT_PUBLIC_DRAW_DATE || '2026-10-10',
    timeZone: 'America/Lima',
    winnerEmail: 'u202216148@upc.edu.pe',
};

export function getDateInTimeZone(date = new Date(), timeZone = DRAW.timeZone) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts(date);
    const value = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
    return `${value.year}-${value.month}-${value.day}`;
}

export function isDrawActiveToday() {
    return getDateInTimeZone() === DRAW.date;
}

export function isDrawWinner(email) {
    return String(email || '').trim().toLowerCase() === DRAW.winnerEmail.toLowerCase();
}

export function getDrawSeenKey(userId) {
    return `kenta:draw:${DRAW.storageId}:seen:${String(userId)}`;
}
