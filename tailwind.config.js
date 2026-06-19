/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: [
        './pages/**/*.{js,jsx,ts,tsx}',
        './components/**/*.{js,jsx,ts,tsx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#6B5BDB',
                    50: '#F4F2FB',
                    100: '#E9E5F7',
                    200: '#D3CBEF',
                    300: '#B5A8E5',
                    400: '#9384DC',
                    500: '#6B5BDB',
                    600: '#5A49C4',
                    700: '#4A3BA3',
                    800: '#3A2E80',
                    900: '#1B1B3A',
                },
                ink: {
                    DEFAULT: '#1B1B3A',
                    soft: '#4B4B6B',
                    mute: '#8A8AA8',
                },
                surface: {
                    DEFAULT: '#FFFFFF',
                    muted: '#F4F2FB',
                    dark: '#1A1A2E',
                    darker: '#0F0F1F',
                },
                success: { DEFAULT: '#22C55E', soft: '#DCFCE7' },
                warning: { DEFAULT: '#F59E0B', soft: '#FEF3C7' },
                danger: { DEFAULT: '#EF4444', soft: '#FEE2E2' },
            },
            boxShadow: {
                card: '0 1px 2px rgba(27, 27, 58, 0.04), 0 4px 12px rgba(27, 27, 58, 0.06)',
            },
            borderRadius: {
                xl2: '1rem',
            },
        },
    },
    plugins: [],
};
