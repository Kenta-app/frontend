import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { postSession } from '../services/api';
import { initializeInteractionQueue } from '../services/interactions';
import { canTrackInteractions } from '../lib/mappers/user';
import { formatDateTimeForApi } from '../lib/time';

const FLUSH_INTERVAL_MS = 180_000;
const MIN_SESSION_SEC = 5;

export default function SessionTracker() {
    const { user, getUserId } = useAuth();
    const sessionStart = useRef(null);
    const flushTimer = useRef(null);

    useEffect(() => {
        if (!canTrackInteractions(user)) return undefined;
        initializeInteractionQueue();

        const resetTimer = () => {
            sessionStart.current = Date.now();
        };

        const flushSession = (force = false) => {
            if (!sessionStart.current) return;
            const durationSec = Math.max(0, Math.round((Date.now() - sessionStart.current) / 1000));
            if (!force && durationSec < MIN_SESSION_SEC) return;

            postSession({
                timeSpentSec: durationSec,
                startedAt: formatDateTimeForApi(new Date(sessionStart.current)),
                userId: getUserId(),
            });
            resetTimer();
        };

        resetTimer();

        flushTimer.current = window.setInterval(() => flushSession(false), FLUSH_INTERVAL_MS);

        const onVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                flushSession(true);
            } else {
                resetTimer();
            }
        };

        const onPageHide = () => flushSession(true);
        const onBeforeUnload = () => flushSession(true);

        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', onPageHide);
        window.addEventListener('beforeunload', onBeforeUnload);

        return () => {
            flushSession(true);
            if (flushTimer.current) window.clearInterval(flushTimer.current);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', onPageHide);
            window.removeEventListener('beforeunload', onBeforeUnload);
        };
    }, [user, getUserId]);

    return null;
}
