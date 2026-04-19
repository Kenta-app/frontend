import clsx from 'clsx';

const SIZES = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base',
    xl: 'w-20 h-20 text-xl',
};

export default function Avatar({ initials = '', size = 'md', className }) {
    return (
        <div
            className={clsx(
                'inline-flex items-center justify-center rounded-full bg-primary text-white font-bold select-none',
                SIZES[size],
                className
            )}
        >
            {initials}
        </div>
    );
}
