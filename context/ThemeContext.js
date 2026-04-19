import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext({
    theme: 'light',
    toggleTheme: () => {},
    setTheme: () => {},
});

const STORAGE_KEY = 'kenta:theme';

export function ThemeProvider({ children }) {
    const [theme, setThemeState] = useState('light');

    useEffect(() => {
        try {
            const stored = window.localStorage.getItem(STORAGE_KEY);
            if (stored === 'dark' || stored === 'light') {
                setThemeState(stored);
                return;
            }
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            setThemeState(prefersDark ? 'dark' : 'light');
        } catch {
            /* noop */
        }
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') root.classList.add('dark');
        else root.classList.remove('dark');
        try {
            window.localStorage.setItem(STORAGE_KEY, theme);
        } catch {
            /* noop */
        }
    }, [theme]);

    const setTheme = useCallback((next) => setThemeState(next), []);
    const toggleTheme = useCallback(
        () => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')),
        []
    );

    return (
        <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    return useContext(ThemeContext);
}
