import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
    finalizeInteractionTracking,
    registerInteractionFinalizer,
} from '../services/interactions';

describe('interaction finalizers', () => {
    let unregister = null;

    beforeEach(() => {
        unregister?.();
        unregister = null;
    });

    it('runs registered finalizers before logout telemetry is flushed', () => {
        const finalizer = vi.fn();
        unregister = registerInteractionFinalizer(finalizer);

        finalizeInteractionTracking();

        expect(finalizer).toHaveBeenCalledOnce();
    });

    it('does not run an unregistered finalizer', () => {
        const finalizer = vi.fn();
        const remove = registerInteractionFinalizer(finalizer);
        remove();

        finalizeInteractionTracking();

        expect(finalizer).not.toHaveBeenCalled();
    });
});
