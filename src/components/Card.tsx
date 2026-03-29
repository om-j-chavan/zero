import { motion } from 'framer-motion';
import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  hoverable?: boolean;
  glow?: boolean;
}

export default function Card({ children, hoverable = false, glow = false, className = '', ...props }: CardProps) {
  return (
    <motion.div
      whileHover={hoverable ? { scale: 1.015, y: -2 } : undefined}
      whileTap={hoverable ? { scale: 0.985 } : undefined}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
      className={`
        bg-[var(--surface)] rounded-2xl p-4 sm:p-5
        border border-[var(--surface-border)]
        transition-all duration-200
        ${hoverable ? 'hover:border-[var(--primary)]/20 hover:shadow-lg hover:shadow-[var(--primary-glow)]' : ''}
        ${glow ? 'shadow-lg shadow-[var(--primary-glow)] border-[var(--primary)]/20' : ''}
        ${className}
      `}
      {...(props as any)}
    >
      {children}
    </motion.div>
  );
}
