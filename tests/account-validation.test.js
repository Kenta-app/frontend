import { describe, expect, it } from 'vitest';

import { isStrongPassword, isValidUsername } from '../lib/accountValidation';

describe('account field validation', () => {
    it('accepts only the username format shown in the form', () => {
        expect(isValidUsername('usuario-20')).toBe(true);
        expect(isValidUsername('@@@')).toBe(false);
        expect(isValidUsername('nombre con espacios')).toBe(false);
    });

    it('uses the same password policy for registration and account settings', () => {
        expect(isStrongPassword('Valid-123')).toBe(true);
        expect(isStrongPassword('12345678')).toBe(false);
        expect(isStrongPassword('lowercase-123')).toBe(false);
        expect(isStrongPassword('NoSymbol123')).toBe(false);
    });
});
