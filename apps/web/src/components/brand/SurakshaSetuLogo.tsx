import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  showTagline?: boolean;
}

/**
 * Official SurakshaSetu Family Protection logo used across headers, portals, and footers.
 */
export function SurakshaSetuLogo({ className, showTagline = false }: LogoProps) {
  return (
    <div className={cn('inline-flex items-center shrink-0', className)}>
      <img
        src="/images/surakshasetu-logo.png"
        alt="SurakshaSetu — Surakshit Aaj, Behtar Kal"
        className={cn(
          'w-auto object-contain mix-blend-multiply',
          showTagline ? 'h-12 sm:h-14' : 'h-10',
        )}
      />
    </div>
  );
}
