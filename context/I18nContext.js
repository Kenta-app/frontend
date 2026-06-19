import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import es from '../locales/es.json';
import en from '../locales/en.json';

const DICTIONARIES = { es, en };
const STORAGE_KEY = 'kenta:locale';
const DEFAULT_LOCALE = 'es';

const I18nContext = createContext({
    locale: DEFAULT_LOCALE,
    setLocale: () => {},
    t: (key) => key,
});

function getByPath(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] != null ? acc[part] : undefined), obj);
}

export function I18nProvider({ children }) {
    const [locale, setLocaleState] = useState(DEFAULT_LOCALE);

    useEffect(() => {
        try {
            const stored = window.localStorage.getItem(STORAGE_KEY);
            if (stored && DICTIONARIES[stored]) setLocaleState(stored);
        } catch {
            /* noop */
        }
    }, []);

    const setLocale = useCallback((next) => {
        if (!DICTIONARIES[next]) return;
        setLocaleState(next);
        try {
            window.localStorage.setItem(STORAGE_KEY, next);
        } catch {
            /* noop */
        }
    }, []);

    const t = useCallback(
        (key, vars) => {
            const dict = DICTIONARIES[locale] || DICTIONARIES[DEFAULT_LOCALE];
            let value = getByPath(dict, key);
            if (value == null) value = getByPath(DICTIONARIES[DEFAULT_LOCALE], key);
            if (typeof value !== 'string') return key;
            if (vars) {
                return value.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : `{${k}}`));
            }
            return value;
        },
        [locale]
    );

    const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

    return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
    return useContext(I18nContext);
}
