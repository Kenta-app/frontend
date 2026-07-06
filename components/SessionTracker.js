import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { postSession } from '../services/api';

const FLUSH_INTERVAL_MS = 60_000;
const MIN_SESSION_SEC = 5;

export default function SessionTracker() {
    const { user, getUserId } = useAuth();
    const sessionStart = useRef(null);
    const flushTimer = useRef(null);

    useEffect(() => {
        if (!user) return undefined;

        const resetTimer = () => {
            sessionStart.current = Date.now();
        };

        const flushSession = (force = false) => {
            if (!sessionStart.current) return;
            const durationSec = Math.max(1, Math.round((Date.now() - sessionStart.current) / 1000));
            if (!force && durationSec < MIN_SESSION_SEC) return;

            postSession({ timeSpentSec: durationSec, userId: getUserId() });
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
