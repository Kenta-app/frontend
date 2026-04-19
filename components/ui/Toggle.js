import clsx from 'clsx';

export default function Toggle({ checked, onChange, ariaLabel }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={ariaLabel}
            onClick={() => onChange && onChange(!checked)}
            className={clsx(
                'relative inline-flex h-7 w-12 items-center rounded-full transition-colors',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                checked ? 'bg-primary' : 'bg-[color:var(--color-border)]'
            )}
        >
            <span
                className={clsx(
                    'inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform',
                    checked ? 'translate-x-6' : 'translate-x-1'
                )}
            />
        </button>
    );
}
