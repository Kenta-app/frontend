import Navbar from './Navbar';
import { useAuth } from '../../context/AuthContext';

export default function Layout({ children, showBack = false, navVariant = 'default', maxWidth = 'max-w-6xl' }) {
    const { user } = useAuth();
    return (
        <div className={user ? 'min-h-screen md:pl-60' : 'min-h-screen flex flex-col'}>
            <Navbar showBack={showBack} variant={navVariant} />
            <main className={`flex-1 w-full ${maxWidth} mx-auto px-4 md:px-6 ${user ? 'pt-6 pb-24 md:py-10' : 'py-6 md:py-10'}`}>
                {children}
            </main>
        </div>
    );
}
