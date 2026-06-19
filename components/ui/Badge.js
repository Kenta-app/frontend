import clsx from 'clsx';

const TONES = {
    danger: 'bg-danger-soft text-danger',
    warning: 'bg-warning-soft text-warning',
    success: 'bg-success-soft text-success',
    neutral: 'bg-primary-100 text-primary-700 dark:bg-primary-700/30 dark:text-primary-200',
    primary: 'bg-primary-100 text-primary-700 dark:bg-primary-700/30 dark:text-primary-200',
    muted: 'bg-[color:var(--color-border)] text-[color:var(--color-ink-soft)]',
};

export default function Badge({ tone = 'neutral', dot = false, children, className }) {
    const dotColor = {
        danger: 'bg-danger',
        warning: 'bg-warning',
        success: 'bg-success',
        neutral: 'bg-primary',
        primary: 'bg-primary',
        muted: 'bg-ink-mute',
    }[tone];

    return (
        <span
            className={clsx(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium',
                TONES[tone],
                className
            )}
        >
            {dot && <span className={clsx('w-1.5 h-1.5 rounded-full', dotColor)} />}
            {children}
        </span>
    );
}
