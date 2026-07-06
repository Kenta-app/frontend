import clsx from 'clsx';

const VARIANTS = {
    primary:
        'bg-primary text-white hover:bg-primary-600 active:bg-primary-700 shadow-sm',
    secondary:
        'bg-white text-primary border border-primary/30 hover:bg-primary-50 dark:bg-surface-dark dark:text-primary-200 dark:border-primary-700',
    ghost:
        'bg-transparent text-[color:var(--color-ink)] hover:bg-primary-50 dark:hover:bg-surface-dark',
    outline:
        'bg-transparent border border-[color:var(--color-border)] text-[color:var(--color-ink)] hover:border-primary hover:text-primary',
    danger: 'bg-danger text-white hover:bg-red-600',
    dangerOutline:
        'bg-white text-danger border border-danger/40 hover:bg-red-50 dark:bg-surface-dark',
    success:
        'bg-success text-white hover:bg-green-600 active:bg-green-700 shadow-sm',
};

const SIZES = {
    sm: 'text-sm px-3 py-2 rounded-lg',
    md: 'text-sm px-4 py-2.5 rounded-xl',
    lg: 'text-base px-5 py-3 rounded-xl',
    xl: 'text-base px-6 py-3.5 rounded-xl',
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
                'inline-flex items-center justify-center gap-2 font-semibold transition select-none',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                'disabled:opacity-60 disabled:cursor-not-allowed',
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
