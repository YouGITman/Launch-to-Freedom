import type { CompassQuadrant } from '../../types';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'accent';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-[var(--bg-elevated)] text-[var(--text-secondary)]',
  success: 'bg-[var(--color-success)]/15 text-[var(--color-success)]',
  warning: 'bg-[var(--color-warning)]/15 text-[var(--color-warning)]',
  danger: 'bg-[var(--color-danger)]/15 text-[var(--color-danger)]',
  info: 'bg-[var(--color-info)]/15 text-[var(--color-info)]',
  accent: 'bg-[var(--accent-primary-muted)] text-[var(--accent-primary)]',
};

export function Badge({ children, variant = 'default', className = '' }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center px-2.5 py-0.5 rounded-[var(--radius-full)]
        text-xs font-medium
        ${variantStyles[variant]}
        ${className}
      `}
    >
      {children}
    </span>
  );
}

const quadrantInfo: Record<CompassQuadrant, { label: string; variant: BadgeVariant }> = {
  'north-star': { label: 'North Star', variant: 'accent' },
  momentum: { label: 'Momentum', variant: 'success' },
  maintenance: { label: 'Maintenance', variant: 'default' },
  reconsider: { label: 'Reconsider', variant: 'warning' },
};

export function QuadrantBadge({ quadrant }: { quadrant: CompassQuadrant }) {
  const info = quadrantInfo[quadrant];
  return <Badge variant={info.variant}>{info.label}</Badge>;
}
