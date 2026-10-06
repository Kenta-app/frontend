import Link from 'next/link';
import { useRouter } from 'next/router';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';

function Brand() {
    return <span className="flex items-center gap-2" aria-label="Kenta">
        <img src="/images/kenta-logo.png" alt="" className="h-9 w-9 object-contain" />
        <img src="/images/kenta-wordmark.png" alt="Kenta" className="h-7 w-auto object-contain" />
    </span>;
}

function NavIcon({ type }) {
    if (type === 'saved') return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    if (type === 'settings') return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.4 1A7 7 0 0 0 15 6.2L14.7 3h-4L10 6a7 7 0 0 0-1.6.9l-2.4-1-2 3.4L6 11a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.4-1a7 7 0 0 0 1.6.9l.5 3.2h4l.5-3.2a7 7 0 0 0 1.6-.9l2.4 1 2-3.4-2-1.5a7 7 0 0 0 .1-1Z" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    if (type === 'analytics') return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M4 20V10m6 10V4m6 16v-7m4 7H2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    if (type === 'logout') return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M10 17l5-5-5-5m5 5H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" strokeLinecap="round" strokeLinejoin="round"/></svg>;
    return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5"><path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4Zm3 4h7m-7 4h7m-7 4h4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function Navbar({ showBack = false, variant = 'default' }) {
    const router = useRouter();
    const { user, logout, isAdmin } = useAuth();
    const { t } = useI18n();
    const isHome = router.pathname === '/home';
    const isSaved = router.pathname === '/saved';
    const isProfile = router.pathname === '/profile' || router.pathname === '/profile/edit';
    const isSettings = router.pathname === '/settings';
    const isAnalytics = router.pathname.startsWith('/admin');
    const signOut = async () => { await logout(); router.push('/'); };
    const navLink = (active) => `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition-all ${active ? 'bg-primary-50 text-primary-700 shadow-[inset_3px_0_0_#6B5BDB] dark:bg-primary-700/20 dark:text-primary-200' : 'text-[color:var(--color-ink-soft)] hover:bg-[color:var(--color-bg)] hover:text-[color:var(--color-ink)]'}`;

    if (user) return <>
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-[color:var(--color-border)] bg-[color:var(--color-surface)]/90 px-4 py-5 shadow-[4px_0_24px_rgba(24,24,47,.035)] backdrop-blur-xl md:flex">
            <div className="absolute inset-y-0 left-0 w-[2px] bg-gradient-to-b from-primary via-primary-300 to-cyan-400"/>
            <Link href={isAdmin ? '/admin/analytics' : '/home'} className="px-2"><Brand/></Link>
            <p className="mb-2 mt-9 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-[color:var(--color-ink-mute)]">{t('common.navigation')}</p>
            <nav className="flex flex-col gap-1" aria-label={t('common.navigation')}>
                {!isAdmin && <Link href="/home" className={navLink(isHome)}><NavIcon type="news"/>{t('common.navNews')}</Link>}
                {!isAdmin && <Link href="/saved" className={navLink(isSaved)}><NavIcon type="saved"/>{t('common.navSaved')}</Link>}
                {isAdmin && <Link href="/admin/analytics" className={navLink(isAnalytics)}><NavIcon type="analytics"/>{t('admin.analytics.nav')}</Link>}
                <Link href="/settings" className={navLink(isSettings)}><NavIcon type="settings"/>{t('profile.settings')}</Link>
            </nav>
            {showBack && <button type="button" onClick={() => router.back()} className="mt-5 flex items-center gap-2 px-3 text-sm font-semibold text-[color:var(--color-ink-mute)] transition hover:text-primary"><span aria-hidden="true">←</span>{t('common.back')}</button>}
            <div className="mt-auto border-t border-[color:var(--color-border)] pt-4">
                <Link href="/profile" className={`flex items-center gap-3 rounded-xl p-2 transition ${isProfile ? 'bg-primary-50 ring-1 ring-primary/10 dark:bg-primary-700/20' : 'hover:bg-[color:var(--color-bg)]'}`}><Avatar initials={user.initials || 'JP'} size="sm"/><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{user.firstName} {user.lastName}</p><p className="truncate text-[11px] text-[color:var(--color-ink-mute)]">{user.email}</p></div></Link>
                <button type="button" onClick={signOut} className="mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[color:var(--color-ink-mute)] transition hover:bg-red-50 hover:text-danger"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4"><path d="M10 17l5-5-5-5m5 5H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" strokeLinecap="round" strokeLinejoin="round"/></svg>{t('common.logout')}</button>
            </div>
        </aside>
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[color:var(--color-border)] bg-[color:var(--color-surface)]/90 px-4 backdrop-blur-xl md:hidden">
            <div className="flex items-center gap-2">{showBack && <button type="button" onClick={() => router.back()} aria-label={t('common.back')} className="grid h-9 w-9 place-items-center rounded-xl text-[color:var(--color-ink-soft)]">←</button>}<Link href={isAdmin ? '/admin/analytics' : '/home'}><Brand/></Link></div><Link href="/profile"><Avatar initials={user.initials || 'JP'} size="sm"/></Link>
        </header>
        <nav aria-label={t('common.navigation')} className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-[color:var(--color-border)] bg-[color:var(--color-surface)]/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
            {(isAdmin ? [
                { href: '/admin/analytics', type: 'analytics', label: t('admin.analytics.nav'), active: isAnalytics },
            ] : [
                { href: '/home', type: 'news', label: t('common.navNews'), active: isHome },
                { href: '/saved', type: 'saved', label: t('common.navSaved'), active: isSaved },
            ]).concat([{ href: '/settings', type: 'settings', label: t('profile.settings'), active: isSettings }]).map((item) => <Link key={item.href} href={item.href} aria-current={item.active ? 'page' : undefined} className={`flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-bold ${item.active ? 'text-primary' : 'text-[color:var(--color-ink-soft)]'}`}><NavIcon type={item.type}/><span className="truncate">{item.label}</span></Link>)}
            <button type="button" onClick={signOut} className="flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 text-[11px] font-bold text-[color:var(--color-ink-soft)] hover:text-danger" aria-label={t('common.logout')}><NavIcon type="logout"/><span className="truncate">{t('common.logout')}</span></button>
        </nav>
    </>;

    return <header className="sticky top-0 z-30 border-b border-[color:var(--color-border)] bg-[color:var(--color-surface)]/85 backdrop-blur-xl"><div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between px-4 md:px-6"><Link href="/"><Brand/></Link><div className="flex items-center gap-2">{variant === 'register' ? <Button variant="outline" size="sm" onClick={() => router.push('/login')}>{t('common.alreadyHaveAccount')}</Button> : variant === 'login' ? <Button variant="outline" size="sm" onClick={() => router.push('/register')}>{t('common.noAccount')}</Button> : <><Button variant="outline" size="sm" onClick={() => router.push('/login')}>{t('common.login')}</Button><Button size="sm" onClick={() => router.push('/register')}>{t('common.register')}</Button></>}</div></div></header>;
}
