import clsx from 'clsx';
import { forwardRef } from 'react';

const Input = forwardRef(function Input(
    { label, hint, error, className, id, ...rest },
    ref
) {
    const inputId = id || rest.name;
    return (
        <div className={clsx('flex flex-col gap-2', className)}>
            {label && (
                <label htmlFor={inputId} className="k-label">
                    {label}
                </label>
            )}
            <input ref={ref} id={inputId} className="k-input" {...rest} />
            {hint && !error && <p className="k-hint">{hint}</p>}
            {error && <p className="text-xs mt-1 text-danger">{error}</p>}
        </div>
    );
});

export default Input;
