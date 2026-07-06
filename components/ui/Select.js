import clsx from 'clsx';
import { useEffect, useId, useRef, useState } from 'react';

function ChevronDown({ className }) {
    return (
        <svg
            className={className}
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
        >
            <path d="M6 9l6 6 6-6" />
        </svg>
    );
}

export default function Select({
    label,
    hint,
    error,
    className,
    name,
    id,
    value,
    onChange,
    options = [],
    placeholder,
}) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef(null);
    const listId = useId();
    const fieldId = id || name;

    const selected = options.find((o) => String(o.value) === String(value));
    const displayLabel = selected?.label ?? placeholder ?? '';

    useEffect(() => {
        if (!open) return undefined;
        const handleClick = (e) => {
            if (!rootRef.current?.contains(e.target)) setOpen(false);
        };
        const handleKey = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        document.addEventListener('keydown', handleKey);
        return () => {
            document.removeEventListener('mousedown', handleClick);
            document.removeEventListener('keydown', handleKey);
        };
    }, [open]);

    const selectOption = (optValue) => {
        onChange?.({ target: { name, value: optValue } });
        setOpen(false);
    };

    return (
        <div className={clsx('flex flex-col gap-2', className)} ref={rootRef}>
            {label && (
                <span id={`${fieldId}-label`} className="k-label">
                    {label}
                </span>
            )}
            <div className="relative">
                <button
                    type="button"
                    id={fieldId}
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-labelledby={label ? `${fieldId}-label` : undefined}
                    aria-controls={listId}
                    onClick={() => setOpen((v) => !v)}
                    className={clsx(
                        'k-select-trigger w-full text-left flex items-center justify-between gap-3',
                        open && 'k-select-trigger-open',
                        error && 'border-danger'
                    )}
                >
                    <span
                        className={clsx(
                            'truncate',
                            !selected && placeholder && 'text-[color:var(--color-ink-mute)]'
                        )}
                    >
                        {displayLabel}
                    </span>
                    <ChevronDown
                        className={clsx(
                            'shrink-0 text-primary transition-transform duration-200',
                            open && 'rotate-180'
                        )}
                    />
                </button>

                {open && (
                    <ul
                        id={listId}
                        role="listbox"
                        aria-labelledby={label ? `${fieldId}-label` : undefined}
                        className="k-select-menu absolute z-50 mt-2 w-full max-h-56 overflow-y-auto"
                    >
                        {options.map((opt) => {
                            const active = String(opt.value) === String(value);
                            return (
                                <li key={String(opt.value)} role="presentation">
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={active}
                                        onClick={() => selectOption(opt.value)}
                                        className={clsx(
                                            'k-select-option w-full text-left',
                                            active && 'k-select-option-active'
                                        )}
                                    >
                                        {opt.label}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
            {hint && !error && <p className="k-hint">{hint}</p>}
            {error && <p className="text-xs mt-1 text-danger">{error}</p>}
        </div>
    );
}
