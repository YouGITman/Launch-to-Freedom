import { forwardRef } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  elevated?: boolean;
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  accentColour?: string;
  children?: React.ReactNode;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
}

const paddingStyles = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ elevated, hoverable, padding = 'md', accentColour, children, className = '', onClick }, ref) => {
    if (hoverable) {
      return (
        <motion.div
          ref={ref}
          whileHover={{ scale: 1.02, boxShadow: 'var(--shadow-md)' }}
          transition={{ duration: 0.2 }}
          className={`
            rounded-[var(--radius-lg)] border border-[var(--border-subtle)] cursor-pointer
            ${elevated ? 'bg-[var(--bg-elevated)] shadow-[var(--shadow-sm)]' : 'bg-[var(--bg-surface)]'}
            ${paddingStyles[padding]}
            ${className}
          `}
          style={accentColour ? { borderLeftColor: accentColour, borderLeftWidth: '3px' } : undefined}
          onClick={onClick}
        >
          {children}
        </motion.div>
      );
    }

    return (
      <div
        ref={ref}
        className={`
          rounded-[var(--radius-lg)] border border-[var(--border-subtle)]
          ${elevated ? 'bg-[var(--bg-elevated)] shadow-[var(--shadow-sm)]' : 'bg-[var(--bg-surface)]'}
          ${paddingStyles[padding]}
          ${className}
        `}
        style={accentColour ? { borderLeftColor: accentColour, borderLeftWidth: '3px' } : undefined}
        onClick={onClick}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
