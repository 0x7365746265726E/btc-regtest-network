import type { ReactNode } from 'react';

type BadgeVariant = 'confirmed' | 'pending' | 'link' | 'wallet' | 'error';

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  confirmed: 'text-status-confirmed border-status-confirmed',
  pending:   'text-status-pending   border-status-pending',
  link:      'text-status-link      border-status-link',
  wallet:    'text-status-wallet    border-status-wallet',
  error:     'text-status-error     border-status-error',
};

interface BadgeProps {
  variant: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export function Badge({ variant, children, className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-block border px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.3em]',
        VARIANT_CLASSES[variant],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}
