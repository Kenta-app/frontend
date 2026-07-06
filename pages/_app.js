import '../styles/globals.css';
import Head from 'next/head';
import { ThemeProvider } from '../context/ThemeContext';
import { I18nProvider } from '../context/I18nContext';
import { AuthProvider } from '../context/AuthContext';
import SessionTracker from '../components/SessionTracker';

export default function MyApp({ Component, pageProps }) {
    return (
        <ThemeProvider>
            <I18nProvider>
                <AuthProvider>
                    <Head>
                        <title>Kenta</title>
                        <meta name="viewport" content="width=device-width, initial-scale=1" />
                    </Head>
                    <SessionTracker />
                    <Component {...pageProps} />
                </AuthProvider>
            </I18nProvider>
        </ThemeProvider>
    );
}
