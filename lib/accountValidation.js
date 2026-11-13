export const USERNAME_PATTERN = /^[\p{L}\p{N}-]{3,20}$/u;

export function isValidUsername(value) {
    return USERNAME_PATTERN.test(String(value || '').trim());
}

export function isStrongPassword(value) {
    const password = String(value || '');
    return password.length >= 8
        && password.length <= 128
        && !/\s/u.test(password)
        && /\p{Lu}/u.test(password)
        && /\p{N}/u.test(password)
        && /[^\p{L}\p{N}]/u.test(password);
}
