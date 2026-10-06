import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { postSession } from '../services/api';
import {
    createClientEventId,
    initializeInteractionQueue,
    registerInteractionFinalizer,
} from '../services/interactions';
import { canTrackInteractions } from '../lib/mappers/user';

const FLUSH_INTERVAL_MS = 180_000;
const MIN_SESSION_SEC = 5;

export default function SessionTracker() {
    const { user, getUserId } = useAuth();
    const sessionStart = useRef(null);
    const activeStart = useRef(null);
    const activeTimeMs = useRef(0);
    const lastFlushedSec = useRef(0);
    const sessionId = useRef(null);
    const flushTimer = useRef(null);

    useEffect(() => {
        if (!canTrackInteractions(user)) return undefined;
        initializeInteractionQueue();

        sessionStart.current = Date.now();
        activeStart.current = document.visibilityState === 'visible' ? Date.now() : null;
        activeTimeMs.current = 0;
        lastFlushedSec.current = 0;
        sessionId.current = createClientEventId('session');

        const pauseActiveTimer = () => {
            if (activeStart.current == null) return;
            activeTimeMs.current += Date.now() - activeStart.current;
            activeStart.current = null;
        };

        const resumeActiveTimer = () => {
            if (activeStart.current == null) activeStart.current = Date.now();
        };

        const flushSession = () => {
            if (!sessionStart.current) return;
            if (activeStart.current != null) {
                activeTimeMs.current += Date.now() - activeStart.current;
                activeStart.current = Date.now();
            }
            const durationSec = Math.max(0, Math.round(activeTimeMs.current / 1000));
            if (durationSec < MIN_SESSION_SEC || durationSec <= lastFlushedSec.current) return;

            postSession({
                timeSpentSec: durationSec,
                startedAt: new Date(sessionStart.current).toISOString(),
                sessionId: sessionId.current,
                userId: getUserId(),
            });
            lastFlushedSec.current = durationSec;
        };

        flushTimer.current = window.setInterval(flushSession, FLUSH_INTERVAL_MS);

        const onVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                pauseActiveTimer();
                flushSession();
            } else {
                resumeActiveTimer();
            }
        };

        const onPageHide = () => {
            pauseActiveTimer();
            flushSession();
        };

        const finalizeSession = () => {
            pauseActiveTimer();
            flushSession();
            // Prevent the React cleanup that follows logout from enqueueing a
            // newer snapshot after the authentication cookie was invalidated.
            sessionStart.current = null;
            activeStart.current = null;
        };

        const unregisterFinalizer = registerInteractionFinalizer(finalizeSession);

        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', onPageHide);

        return () => {
            unregisterFinalizer();
            pauseActiveTimer();
            flushSession();
            if (flushTimer.current) window.clearInterval(flushTimer.current);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', onPageHide);
        };
    }, [user, getUserId]);

    return null;
}
