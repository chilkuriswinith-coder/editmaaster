import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'glass' | 'outline' | 'danger';
export type ButtonShape = 'pill' | 'chamfer' | 'editorial';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  children: ReactNode;
  variant?: ButtonVariant;
  shape?: ButtonShape;
  size?: ButtonSize;
  showArrow?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  className?: string;
}

type LinkActionProps = BaseProps & {
  to: string;
  disabled?: boolean;
  onClick?: () => void;
};

type NativeButtonProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    to?: undefined;
  };

export type ActionButtonProps = LinkActionProps | NativeButtonProps;

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs gap-1.5',
  md: 'px-6 py-3 text-sm gap-2',
  lg: 'px-7 py-4 text-base gap-2.5',
};

const SHAPE_CLASSES: Record<ButtonShape, string> = {
  pill: 'rounded-btn',
  chamfer: 'chamfer-card rounded-none',
  editorial: 'rounded-md',
};

function getVariantStyle(variant: ButtonVariant): {
  classes: string;
  style?: React.CSSProperties;
} {
  switch (variant) {
    case 'primary':
      return {
        classes:
          'bg-accent text-accentFg hover:bg-accentHover font-heading font-bold shadow-[0_0_28px_-6px_var(--glow-primary)]',
      };
    case 'secondary':
      return {
        classes: 'font-heading font-semibold text-canvas',
        style: {
          backgroundColor: 'var(--accent-secondary)',
          color: 'var(--accent-secondary-fg)',
        },
      };
    case 'glass':
      return {
        classes: 'glass-panel text-ink hover:bg-hoverSurface font-heading font-semibold',
      };
    case 'outline':
      return {
        classes: 'bg-transparent text-ink hover:bg-hoverSurface font-heading font-semibold',
        style: {
          border: '1px solid var(--border-strong)',
        },
      };
    case 'danger':
      return {
        classes: 'bg-rose-600 text-white hover:bg-rose-500 font-heading font-semibold',
      };
  }
}

export function ActionButton(props: ActionButtonProps) {
  const {
    children,
    variant = 'primary',
    shape = 'pill',
    size = 'md',
    showArrow = false,
    loading = false,
    icon,
    className = '',
  } = props;

  const variantMeta = getVariantStyle(variant);
  const sharedClasses = [
    'group relative inline-flex items-center justify-center whitespace-nowrap transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50',
    SIZE_CLASSES[size],
    SHAPE_CLASSES[shape],
    variantMeta.classes,
    className,
  ].join(' ');

  const content = (
    <>
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : (
        icon && <span className="shrink-0">{icon}</span>
      )}
      <span>{children}</span>
      {showArrow && !loading && (
        <ArrowUpRight
          className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      )}
    </>
  );

  if (props.to !== undefined) {
    if (props.disabled) {
      return (
        <span
          aria-disabled="true"
          className={`${sharedClasses} cursor-not-allowed opacity-50`}
          style={variantMeta.style}
        >
          {content}
        </span>
      );
    }
    return (
      <Link
        to={props.to}
        onClick={props.onClick}
        className={sharedClasses}
        style={variantMeta.style}
      >
        {content}
      </Link>
    );
  }

  const {
    variant: _v,
    shape: _s,
    size: _sz,
    showArrow: _sa,
    loading: _l,
    icon: _i,
    className: _c,
    disabled,
    type = 'button',
    ...rest
  } = props;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={sharedClasses}
      style={variantMeta.style}
      {...rest}
    >
      {content}
    </button>
  );
}
