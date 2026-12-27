import React from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F27024] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
        variant === 'primary' && 'bg-[#F27024] text-white shadow-sm hover:bg-[#D95D1E]',
        variant === 'secondary' &&
          'border border-hairline bg-white text-ink-primary shadow-sm hover:bg-[#FDF5ED]',
        variant === 'ghost' && 'text-ink-secondary hover:bg-[#FDF5ED] hover:text-ink-primary',
        variant === 'danger' && 'bg-status-danger text-white hover:opacity-90',
        size === 'sm' && 'h-8 px-3.5 text-[13px]',
        size === 'md' && 'h-10 px-5 text-[14px]',
        size === 'lg' && 'h-12 px-6 text-[15px]',
        className,
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-hairline bg-white p-6 shadow-card',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Badge({
  variant = 'neutral',
  className,
  children,
}: {
  variant?: 'neutral' | 'success' | 'warning' | 'danger' | 'saffron';
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-semibold',
        variant === 'neutral' && 'bg-surface-subtle text-ink-secondary',
        variant === 'success' && 'bg-[#E8F5EC] text-[#1F6E43]',
        variant === 'warning' && 'bg-status-warningBg text-status-warning',
        variant === 'danger' && 'bg-status-dangerBg text-status-danger',
        variant === 'saffron' && 'bg-[#FDF0E6] text-[#D95D1E]',
        className,
      )}
    >
      {children}
    </span>
  );
}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        'h-11 w-full rounded-lg border border-hairline bg-[#F8F9FA] px-3.5 text-[14px] text-ink-primary placeholder:text-ink-muted focus:border-[#F27024] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#F27024]/20',
        className,
      )}
      {...props}
    />
  );
});
