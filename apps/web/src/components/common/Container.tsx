import type { ReactNode } from 'react';

interface ContainerProps {
  children: ReactNode;
  className?: string;
}

export function Container({ children, className = '' }: ContainerProps) {
  return (
    <div className={`mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 ${className}`}>
      {children}
    </div>
  );
}

interface EditorialGridProps {
  children: ReactNode;
  className?: string;
}

export function EditorialGrid({ children, className = '' }: EditorialGridProps) {
  return (
    <div className={`grid grid-cols-1 gap-5 md:grid-cols-12 md:gap-6 ${className}`}>
      {children}
    </div>
  );
}

interface AsymmetricSplitProps {
  left: ReactNode;
  right: ReactNode;
  ratio?: '7-5' | '5-7' | '8-4';
  className?: string;
}

export function AsymmetricSplit({
  left,
  right,
  ratio = '7-5',
  className = '',
}: AsymmetricSplitProps) {
  const cols =
    ratio === '7-5'
      ? ['lg:col-span-7', 'lg:col-span-5']
      : ratio === '5-7'
        ? ['lg:col-span-5', 'lg:col-span-7']
        : ['lg:col-span-8', 'lg:col-span-4'];

  return (
    <div className={`grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10 ${className}`}>
      <div className={cols[0]}>{left}</div>
      <div className={cols[1]}>{right}</div>
    </div>
  );
}

interface HairlineRuleProps {
  label?: string;
  code?: string;
  className?: string;
}

export function HairlineRule({ label, code, className = '' }: HairlineRuleProps) {
  return (
    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 ${className}`}>
      {label && (
        <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-inkSubtle">
          {label}
        </span>
      )}
      <div className="h-px min-w-[32px] flex-1" style={{ backgroundColor: 'var(--border-subtle)' }} />
      {code && (
        <span className="max-w-full font-mono text-[11px] uppercase tracking-[0.18em] text-accent">
          {code}
        </span>
      )}
    </div>
  );
}

interface TimecodeBadgeProps {
  label: string;
  pulse?: boolean;
}

export function TimecodeBadge({ label, pulse = false }: TimecodeBadgeProps) {
  return (
    <span
      className="inline-flex max-w-full items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-inkMuted sm:px-3.5 sm:text-[11px] sm:tracking-[0.18em]"
      style={{
        backgroundColor: 'var(--bg-glass)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <span
        className={`h-2 w-2 shrink-0 rounded-full bg-accent ${pulse ? 'animate-pulse' : ''}`}
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
    </span>
  );
}
