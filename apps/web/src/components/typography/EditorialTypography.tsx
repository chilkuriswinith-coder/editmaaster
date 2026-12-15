import type { ReactNode } from 'react';

interface DisplayHeadlineProps {
  children: ReactNode;
  as?: 'h1' | 'h2' | 'h3';
  outline?: boolean;
  className?: string;
}

export function DisplayHeadline({
  children,
  as: Tag = 'h1',
  outline = false,
  className = '',
}: DisplayHeadlineProps) {
  return (
    <Tag
      className={`font-display font-extrabold uppercase leading-[0.92] ${
        outline ? 'outline-display' : 'text-ink'
      } ${className}`}
      style={{ letterSpacing: 'var(--tracking-display)' }}
    >
      {children}
    </Tag>
  );
}

interface EditorialContrastTitleProps {
  italicLead: string;
  boldMain: string;
  accentWord?: string;
  size?: 'hero' | 'section';
  className?: string;
}

export function EditorialContrastTitle({
  italicLead,
  boldMain,
  accentWord,
  size = 'hero',
  className = '',
}: EditorialContrastTitleProps) {
  const leadScale =
    size === 'hero'
      ? 'text-[clamp(2.5rem,5.4vw,5.25rem)]'
      : 'text-[clamp(1.75rem,3.4vw,3.1rem)]';
  const mainScale =
    size === 'hero'
      ? 'text-[clamp(3.1rem,7.2vw,6.8rem)]'
      : 'text-[clamp(2.25rem,4.6vw,4.25rem)]';

  return (
    <div className={`space-y-1 ${className}`}>
      <p
        className={`font-editorial italic font-normal leading-[0.98] text-inkMuted ${leadScale}`}
      >
        {italicLead}
      </p>
      <h1
        className={`font-display font-extrabold uppercase leading-[0.9] text-ink ${mainScale}`}
        style={{ letterSpacing: 'var(--tracking-display)' }}
      >
        {boldMain}{' '}
        {accentWord && <span className="text-accent">{accentWord}</span>}
      </h1>
    </div>
  );
}

interface TechnicalLabelProps {
  children: ReactNode;
  className?: string;
}

export function TechnicalLabel({ children, className = '' }: TechnicalLabelProps) {
  return (
    <span
      className={`block font-mono text-[11px] uppercase tracking-[0.24em] text-accent ${className}`}
    >
      {children}
    </span>
  );
}

interface KineticMetricProps {
  value: string;
  label: string;
  code?: string;
}

export function KineticMetric({ value, label, code }: KineticMetricProps) {
  return (
    <div
      className="flex flex-col justify-between gap-2 p-5"
      style={{
        borderLeft: '1px solid var(--border-subtle)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-inkSubtle">
          {label}
        </span>
        {code && (
          <span className="font-mono text-[10px] text-accent">{code}</span>
        )}
      </div>
      <div
        className="font-display text-3xl font-extrabold text-ink sm:text-4xl"
        style={{ letterSpacing: 'var(--tracking-display)' }}
      >
        {value}
      </div>
    </div>
  );
}
