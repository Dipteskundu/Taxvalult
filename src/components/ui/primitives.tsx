import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

/* ---------------------------------------------------------------------------
 * Button (SRS FR-UI-03: primary, secondary, ghost variants)
 * ------------------------------------------------------------------------- */
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white hover:bg-accent-hover active:bg-accent-hover disabled:bg-accent/50',
  secondary:
    'bg-background text-ink border border-border hover:border-ink/30 hover:bg-surface disabled:opacity-50',
  ghost: 'bg-transparent text-muted hover:text-ink hover:bg-surface disabled:opacity-50',
  danger: 'bg-danger text-white hover:opacity-90 disabled:opacity-50',
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-base',
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors duration-150 disabled:cursor-not-allowed ${buttonVariants[variant]} ${buttonSizes[size]} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}

/* ---------------------------------------------------------------------------
 * Input + Label + Field (labelled form controls, FR-UI-08)
 * ------------------------------------------------------------------------- */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ invalid = false, className = '', ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={`h-11 w-full rounded-md border bg-background px-3.5 text-sm text-ink placeholder:text-muted/70 transition-colors duration-150 disabled:bg-surface disabled:text-muted ${
        invalid ? 'border-danger' : 'border-border focus:border-accent'
      } ${className}`}
      {...props}
    />
  );
}

export function Label({ children, htmlFor }: { children: ReactNode; htmlFor: string }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-ink">
      {children}
    </label>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="text-sm text-danger">
      {message}
    </p>
  );
}

export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-sm text-muted">{hint}</p>}
      <FieldError message={error} />
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Card (thin borders, 12px radius - FR-UI-04)
 * ------------------------------------------------------------------------- */
export function Card({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-lg border border-border bg-background p-6 ${className}`}>
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Badge for statuses
 * ------------------------------------------------------------------------- */
const badgeTones = {
  neutral: 'border-border bg-surface text-muted',
  accent: 'border-accent/20 bg-accent/5 text-accent',
  success: 'border-success/20 bg-success/5 text-success',
  warning: 'border-warning/20 bg-warning/5 text-warning',
  danger: 'border-danger/20 bg-danger/5 text-danger',
} as const;

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: keyof typeof badgeTones;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${badgeTones[tone]}`}
    >
      {children}
    </span>
  );
}

/* ---------------------------------------------------------------------------
 * Empty state (FR-UI-11: designed empty states for every list)
 * ------------------------------------------------------------------------- */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface/50 px-6 py-14 text-center">
      {icon && <div className="mb-4 text-muted">{icon}</div>}
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Skeleton loader (FR-UI-03)
 * ------------------------------------------------------------------------- */
export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-md bg-border/70 ${className}`}
    />
  );
}

/* ---------------------------------------------------------------------------
 * Alert for inline messages
 * ------------------------------------------------------------------------- */
const alertTones = {
  info: 'border-accent/20 bg-accent/5 text-ink',
  success: 'border-success/20 bg-success/5 text-ink',
  error: 'border-danger/20 bg-danger/5 text-ink',
  warning: 'border-warning/20 bg-warning/5 text-ink',
} as const;

export function Alert({
  tone = 'info',
  children,
  className = '',
}: {
  tone?: keyof typeof alertTones;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-md border px-4 py-3 text-sm ${alertTones[tone]} ${className}`}
    >
      {children}
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Disclaimer shown near AI features (SRS 2.7 / FR-QA-08)
 * ------------------------------------------------------------------------- */
export function AiDisclaimer({ className = '' }: { className?: string }) {
  return (
    <p className={`text-xs text-muted ${className}`}>
      TaxVault retrieves and summarises documents. It does not give legal or tax advice.
      Answers cite their sources so you can verify every claim.
    </p>
  );
}
