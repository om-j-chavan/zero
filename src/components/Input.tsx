import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export default function Input({ label, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider">{label}</label>}
      <input
        className={`bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-2.5 text-[var(--text)] text-sm outline-none focus:border-[var(--primary)]/50 focus:shadow-[0_0_0_3px_var(--primary-glow)] transition-all duration-200 placeholder:text-[var(--muted)]/60 ${className}`}
        {...props}
      />
    </div>
  );
}
