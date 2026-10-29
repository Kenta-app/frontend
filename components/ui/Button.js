import clsx from 'clsx';

const VARIANTS = {
    primary:
        'border border-primary bg-gradient-to-b from-primary to-primary-600 text-white shadow-[0_7px_18px_rgba(107,91,219,.22)] hover:-translate-y-0.5 hover:from-primary-600 hover:to-primary-700 hover:shadow-[0_10px_25px_rgba(107,91,219,.30)] active:translate-y-0 dark:border-primary-700 dark:from-primary-700 dark:to-primary-800 dark:shadow-[0_5px_14px_rgba(27,27,58,.30)] dark:hover:from-primary-600 dark:hover:to-primary-700 dark:hover:shadow-[0_7px_18px_rgba(27,27,58,.38)]',
    secondary:
        'border border-primary/20 bg-primary-50 text-primary-700 shadow-sm hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary-100 dark:bg-primary-700/20 dark:text-primary-200 dark:border-primary-700',
    ghost:
        'border border-transparent bg-transparent text-[color:var(--color-ink-soft)] hover:bg-primary-50 hover:text-primary-700 dark:hover:bg-primary-700/20 dark:hover:text-primary-200',
    outline:
        'border border-[color:var(--color-border)] bg-[color:var(--color-surface)] text-[color:var(--color-ink)] shadow-[0_1px_2px_rgba(24,24,47,.04)] hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary-50 hover:text-primary-700 hover:shadow-[0_6px_16px_rgba(24,24,47,.08)] dark:hover:bg-primary-700/20 dark:hover:text-primary-200',
    danger: 'border border-red-500 bg-gradient-to-b from-red-500 to-red-600 text-white shadow-[0_7px_18px_rgba(239,68,68,.20)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(239,68,68,.28)] dark:border-red-700 dark:from-red-700 dark:to-red-800 dark:shadow-[0_5px_14px_rgba(0,0,0,.24)]',
    dangerOutline:
        'border border-red-200 bg-red-50 text-red-700 hover:-translate-y-0.5 hover:border-red-300 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300',
    success:
        'border border-emerald-500 bg-gradient-to-b from-emerald-500 to-emerald-600 text-white shadow-[0_7px_18px_rgba(16,185,129,.20)] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(16,185,129,.28)] dark:border-emerald-700 dark:from-emerald-700 dark:to-emerald-800 dark:shadow-[0_5px_14px_rgba(0,0,0,.24)]',
    reactionPositive:
        'border border-[color:var(--color-border)] bg-[color:var(--color-surface)] text-[color:var(--color-ink-soft)] hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-300',
    reactionPositiveSelected:
        'border border-emerald-300 bg-emerald-50 text-emerald-700 shadow-[inset_0_0_0_1px_rgba(16,185,129,.04)] hover:-translate-y-0.5 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300',
    reactionNegative:
        'border border-[color:var(--color-border)] bg-[color:var(--color-surface)] text-[color:var(--color-ink-soft)] hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:hover:border-rose-800 dark:hover:bg-rose-950/30 dark:hover:text-rose-300',
    reactionNegativeSelected:
        'border border-rose-300 bg-rose-50 text-rose-700 shadow-[inset_0_0_0_1px_rgba(244,63,94,.04)] hover:-translate-y-0.5 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-300',
    saved:
        'border border-primary/30 bg-primary-50 text-primary-700 shadow-[inset_0_0_0_1px_rgba(107,91,219,.04)] hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary-100 hover:shadow-[0_6px_16px_rgba(107,91,219,.10)] dark:border-primary-700 dark:bg-primary-700/20 dark:text-primary-200 dark:hover:bg-primary-700/30',
};

const SIZES = {
    sm: 'min-h-9 text-sm px-3.5 py-2 rounded-xl',
    md: 'min-h-11 text-sm px-[1.125rem] py-2.5 rounded-[.85rem]',
    lg: 'min-h-[3.25rem] text-[15px] px-5 py-3 rounded-2xl',
    xl: 'min-h-14 text-base px-6 py-3.5 rounded-2xl',
};

export default function Button({
    children,
    variant = 'primary',
    size = 'md',
    type = 'button',
    className,
    disabled,
    ...rest
}) {
    return (
        <button
            type={type}
            disabled={disabled}
            className={clsx(
                'relative isolate inline-flex items-center justify-center gap-2 font-bold tracking-[-.01em] transition-all duration-200 select-none',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/45 focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--color-bg)]',
                'disabled:pointer-events-none disabled:opacity-50 active:scale-[.985]',
                VARIANTS[variant],
                SIZES[size],
                className
            )}
            {...rest}
        >
            {children}
        </button>
    );
}
