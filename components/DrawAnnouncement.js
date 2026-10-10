import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { confirmDrawRead } from '../services/api';
import { DRAW, getDrawSeenKey, isDrawActiveToday, isDrawWinner } from '../lib/draw';

export default function DrawAnnouncement() {
    const { user, loading } = useAuth();
    const [open, setOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const dialogRef = useRef(null);

    const userId = user?.userId ?? user?.id;
    const winner = isDrawWinner(user?.email);

    function markAsSeen() {
        if (userId) window.localStorage.setItem(getDrawSeenKey(userId), 'true');
    }

    useEffect(() => {
        if (loading || !userId || !isDrawActiveToday()) return;
        const key = getDrawSeenKey(userId);
        if (window.localStorage.getItem(key)) return;
        setOpen(true);
    }, [loading, userId]);

    useEffect(() => {
        if (!open) return undefined;
        dialogRef.current?.focus();
        const onKeyDown = (event) => {
            if (event.key === 'Escape') setOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open]);

    async function handleWinnerConfirmation(event) {
        event.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            await confirmDrawRead({ drawId: DRAW.id });
            markAsSeen();
            setOpen(false);
        } catch (requestError) {
            setError(requestError?.message || 'No se pudo enviar la confirmación. Inténtalo nuevamente.');
        } finally {
            setSubmitting(false);
        }
    }

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#18182f]/75 p-4 backdrop-blur-sm" role="presentation">
            <section ref={dialogRef} tabIndex="-1" role="dialog" aria-modal="true" aria-labelledby="draw-title" className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-md flex-col overflow-hidden rounded-3xl bg-[color:var(--color-surface)] shadow-2xl outline-none md:grid md:max-w-4xl md:grid-cols-2">
                <div className="flex w-full shrink-0 justify-center bg-[#4630ae] p-2 sm:p-3 md:items-center md:p-5">
                    <img src={winner ? '/images/sorteo/imagen-ganador.png' : '/images/sorteo/imagen-perdedor.png'} alt={winner ? 'Anuncio del ganador del sorteo Kenta' : 'Anuncio de participación del sorteo Kenta'} className="max-h-28 w-auto max-w-full rounded-xl object-contain shadow-xl sm:max-h-32 md:max-h-[82vh] md:rounded-2xl" />
                </div>
                <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto p-5 sm:p-6 md:p-8">
                    <button type="button" onClick={() => setOpen(false)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-xl text-[color:var(--color-ink-mute)] transition hover:bg-[color:var(--color-surface-soft)] hover:text-[color:var(--color-ink)]" aria-label="Cerrar anuncio">×</button>
                    {winner ? (
                        <form onSubmit={handleWinnerConfirmation} className="my-auto space-y-4 pt-4 sm:space-y-5 sm:pt-5">
                            <div>
                                <p className="mb-1 text-xl sm:mb-2 sm:text-2xl" aria-hidden="true">🎉</p>
                                <h2 id="draw-title" className="pr-8 text-xl font-black tracking-tight text-primary sm:text-2xl md:text-3xl">¡Felicidades! Eres el ganador</h2>
                            </div>
                            <p className="text-sm leading-6 text-[color:var(--color-ink-soft)]">Te llevas <strong>S/ 80</strong>. Gracias por participar en nuestra investigación y dedicar tu tiempo a probar Kenta. Tu apoyo ha sido muy importante para el desarrollo de nuestra tesis.</p>
                            <p className="text-sm leading-6 text-[color:var(--color-ink-soft)]">Te enviaremos un correo a la dirección con la que iniciaste sesión para coordinar la entrega del premio.</p>
                            {error && <p className="text-sm text-danger" role="alert">{error}</p>}
                            <button type="submit" disabled={submitting} className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-bold text-white transition hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-60">{submitting ? 'Enviando confirmación…' : 'Confirmar lectura'}</button>
                            <p className="text-center text-xs text-[color:var(--color-ink-mute)]">Al confirmar, te enviaremos un correo automático a tu cuenta registrada.</p>
                        </form>
                    ) : (
                        <div className="my-auto space-y-4 py-8 text-center">
                            <h2 id="draw-title" className="text-2xl font-black tracking-tight text-primary md:text-3xl">Gracias por participar</h2>
                            <p className="text-sm leading-6 text-[color:var(--color-ink-soft)]">Agradecemos mucho tu participación en Kenta. Tu apoyo fue muy importante para nuestra tesis.</p>
                            <button type="button" onClick={() => { markAsSeen(); setOpen(false); }} className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-700">Confirmar lectura</button>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
