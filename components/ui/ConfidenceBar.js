import clsx from 'clsx';

export function confidenceTone(pct) {
    if (pct >= 80) return 'success';
    if (pct >= 50) return 'warning';
    return 'danger';
}

export default function ConfidenceBar({ value = 0, label = 'Confianza', className }) {
    const tone = confidenceTone(value);
    const barColor = {
        success: 'bg-success',
        warning: 'bg-warning',
        danger: 'bg-danger',
    }[tone];
    const textColor = {
        success: 'text-success',
        warning: 'text-warning',
        danger: 'text-danger',
    }[tone];

    return (
        <div className={clsx('flex items-center gap-3', className)}>
            <span className="text-xs text-[color:var(--color-ink-mute)]">{label}</span>
            <div className="relative w-24 h-1.5 rounded-full bg-[color:var(--color-border)] overflow-hidden">
                <div
                    className={clsx('h-full rounded-full transition-all', barColor)}
                    style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
                />
            </div>
            <span className={clsx('text-xs font-semibold', textColor)}>{value}%</span>
        </div>
    );
}
