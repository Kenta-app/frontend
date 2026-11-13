// Interacciones autenticadas mediante la cookie de sesión HttpOnly.
import { request, BASE_URL, getAuthUserId } from '../lib/apiClient';

const QUEUE_PREFIX = 'kenta:interaction-queue:';
const MAX_BATCH_SIZE = 100;
const FLUSH_INTERVAL_MS = 30_000;
const MAX_TRACKED_DURATION_SEC = 86_400;
// The API rejects tracking timestamps older than two days. Use a one-hour
// safety margin so a stale offline event cannot invalidate the whole batch.
const MAX_QUEUE_EVENT_AGE_MS = 47 * 60 * 60 * 1000;
const MAX_FUTURE_SKEW_MS = 4 * 60 * 1000;
let flushTimer = null;
let lifecycleInitialized = false;
let flushPromise = null;
const interactionFinalizers = new Set();

export function registerInteractionFinalizer(finalizer) {
    if (typeof finalizer !== 'function') return () => {};
    interactionFinalizers.add(finalizer);
    return () => interactionFinalizers.delete(finalizer);
}

export function finalizeInteractionTracking() {
    for (const finalizer of [...interactionFinalizers]) {
        try {
            finalizer();
        } catch {
            // Telemetry must never block logout or navigation.
        }
    }
}

export function createClientEventId(prefix = 'evt') {
    const random = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    return `${prefix}-${random}`.slice(0, 64);
}

// reacción útil (1) o no útil (-1)
export async function postReaction({ newsId, reaction, userId }) {
    return request('/interactions/reaction', {
        method: 'POST',
        auth: true,
        userId,
        body: { newsId: Number(newsId), reaction },
    });
}

export async function getReaction(newsId, userId) {
    try {
        const data = await request(`/interactions/reaction/${newsId}`, {
            auth: true,
            userId,
        });
        const value = Number(data?.reaction ?? data?.value);
        return value === 1 || value === -1 ? value : null;
    } catch (err) {
        if (err?.status === 404 || err?.status === 405) return null;
        throw err;
    }
}

export async function deleteReaction(newsId, userId) {
    return request(`/interactions/reaction/${newsId}`, {
        method: 'DELETE',
        auth: true,
        userId,
    });
}

function queueKey(userId) {
    return `${QUEUE_PREFIX}${userId}`;
}

function readQueue(userId) {
    if (typeof window === 'undefined') return [];
    try {
        const value = JSON.parse(window.localStorage.getItem(queueKey(userId)) || '[]');
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function writeQueue(userId, events) {
    if (typeof window === 'undefined') return;
    try {
        if (events.length) {
            window.localStorage.setItem(queueKey(userId), JSON.stringify(events));
        } else {
            window.localStorage.removeItem(queueKey(userId));
        }
    } catch {
        /* localStorage puede estar bloqueado; la interacción no debe romper la UI */
    }
}

function parseQueueTimestamp(value) {
    if (!value) return Number.NaN;
    const raw = String(value);
    const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw);
    return Date.parse(hasTimezone ? raw : `${raw}Z`);
}

export function prepareQueuedEvents(events, nowMs = Date.now()) {
    const queue = [];
    const payload = [];
    let dropped = 0;

    for (const event of Array.isArray(events) ? events : []) {
        const queuedAtMs = event.queuedAt ? parseQueueTimestamp(event.queuedAt) : null;
        const startedAtMs = event.type === 'session' && event.startedAt
            ? parseQueueTimestamp(event.startedAt)
            : null;
        const timestamps = [queuedAtMs, startedAtMs].filter((value) => value != null);
        const invalid = timestamps.some(
            (value) => !Number.isFinite(value)
                || value < nowMs - MAX_QUEUE_EVENT_AGE_MS
                || value > nowMs + MAX_FUTURE_SKEW_MS
        );
        if (invalid) {
            dropped += 1;
            continue;
        }

        queue.push(event);
        const { queuedAt: _queuedAt, ...requestEvent } = event;
        payload.push(requestEvent);
    }

    return { queue, payload, dropped };
}

function scheduleFlush() {
    if (typeof window === 'undefined' || flushTimer) return;
    flushTimer = window.setTimeout(() => {
        flushTimer = null;
        flushInteractionQueue().catch(() => {});
    }, FLUSH_INTERVAL_MS);
}

export function initializeInteractionQueue() {
    if (typeof window === 'undefined' || lifecycleInitialized) return;
    lifecycleInitialized = true;
    // Defer the flush until all pagehide/visibility listeners have enqueued
    // their final snapshots. A synchronous flush here can run before the
    // session and reading trackers and leave their last event unsent.
    const flushFinal = () => {
        const run = () => flushInteractionQueue({ keepalive: true }).catch(() => {});
        if (typeof queueMicrotask === 'function') queueMicrotask(run);
        else Promise.resolve().then(run);
    };
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') flushFinal();
    });
    window.addEventListener('pagehide', flushFinal);
    if (readQueue(getAuthUserId()).length) scheduleFlush();
}

export function enqueueInteraction(event, userId) {
    const uid = userId ?? getAuthUserId();
    if (!uid) return Promise.resolve();

    initializeInteractionQueue();
    const queue = readQueue(uid);
    queue.push({
        ...event,
        eventId: event.eventId || createClientEventId(),
        queuedAt: event.queuedAt || new Date().toISOString(),
    });
    writeQueue(uid, queue);

    if (queue.length >= MAX_BATCH_SIZE) {
        return flushInteractionQueue({ userId: uid });
    }
    scheduleFlush();
    return Promise.resolve();
}

export async function flushInteractionQueue({ userId, keepalive = false } = {}) {
    const uid = userId ?? getAuthUserId();
    if (!uid) return;

    // A scheduled flush may already be sending the previous queue snapshot.
    // Wait for it and then re-read storage so an explicit logout flush also
    // delivers events appended while that request was in flight.
    while (flushPromise) {
        try {
            await flushPromise;
        } catch {
            // The caller gets a fresh attempt below; a failed background
            // request must not make logout skip the remaining queue.
        }
    }

    const storedQueue = readQueue(uid);
    if (!storedQueue.length) return;
    const prepared = prepareQueuedEvents(storedQueue);
    if (prepared.dropped) writeQueue(uid, prepared.queue);
    if (!prepared.queue.length) return;
    const queuedEvents = prepared.queue.slice(0, MAX_BATCH_SIZE);
    const events = prepared.payload.slice(0, MAX_BATCH_SIZE);
    const currentFlush = (async () => {
        const response = await fetch(`${BASE_URL}/interactions/batch`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ events }),
            keepalive,
            credentials: 'include',
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        writeQueue(uid, readQueue(uid).slice(queuedEvents.length));
    })();
    flushPromise = currentFlush;

    try {
        await currentFlush;
    } finally {
        if (flushPromise === currentFlush) flushPromise = null;
        if (readQueue(uid).length) scheduleFlush();
    }
}

// tiempo de lectura en segundos — keepalive para que no se pierda al salir
export function postView({ newsId, timeSpentSec, eventId, userId }) {
    const id = Number(newsId);
    const seconds = Number(timeSpentSec);
    if (!Number.isFinite(id) || !Number.isFinite(seconds) || seconds < 0) {
        return Promise.resolve();
    }
    return enqueueInteraction({
        type: 'view',
        newsId: id,
        timeSpentSec: Math.min(Math.round(seconds), MAX_TRACKED_DURATION_SEC),
        eventId,
    }, userId);
}

// click en enlace original
export function postClick({ newsId, userId }) {
    const id = Number(newsId);
    if (!Number.isFinite(id)) return Promise.resolve();
    const uid = userId ?? getAuthUserId();
    return enqueueInteraction({ type: 'click', newsId: id }, uid)
        .then(() => flushInteractionQueue({ userId: uid, keepalive: true }));
}

// click en noticia del feed para abrir detalle
export function postDetailClick({ newsId, userId }) {
    const id = Number(newsId);
    if (!Number.isFinite(id)) return Promise.resolve();
    return enqueueInteraction({ type: 'detail-click', newsId: id }, userId);
}

export function postRelatedSourceClick({ newsId, targetUrl, sourceName, userId }) {
    const id = Number(newsId);
    if (!Number.isFinite(id) || !targetUrl) return Promise.resolve();
    return enqueueInteraction({
        type: 'related-click',
        newsId: id,
        targetUrl: String(targetUrl),
        sourceName: sourceName ? String(sourceName) : null,
    }, userId);
}

// tiempo de sesión en la app (segundos) — no lleva newsId
export function postSession({ timeSpentSec, durationSec, startedAt, sessionId, userId }) {
    const seconds = Number(timeSpentSec ?? durationSec);
    if (!Number.isFinite(seconds) || seconds < 0) return Promise.resolve();

    const payload = { timeSpentSec: Math.min(Math.round(seconds), MAX_TRACKED_DURATION_SEC) };
    if (startedAt) payload.startedAt = startedAt;
    if (sessionId) payload.sessionId = sessionId;
    return enqueueInteraction({ type: 'session', ...payload }, userId);
}

