'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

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

/* ---------------------------------------------------------------------------
 * Select (styled native <select> — keyboard and screen-reader friendly)
 * ------------------------------------------------------------------------- */
export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ invalid = false, className = '', children, ...props }: SelectProps) {
  return (
    <select
      aria-invalid={invalid || undefined}
      className={`h-11 w-full appearance-none rounded-md border bg-background px-3.5 pr-9 text-sm text-ink transition-colors duration-150 disabled:bg-surface disabled:text-muted ${
        invalid ? 'border-danger' : 'border-border focus:border-accent'
      } ${className}`}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%2352525b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 0.75rem center',
      }}
      {...props}
    >
      {children}
    </select>
  );
}

/** Compact variant used inside filter bars. */
export function FilterSelect({
  className = '',
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={`h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-ink transition-colors duration-150 focus:border-accent ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}

/* ---------------------------------------------------------------------------
 * Modal dialog (FR-UI-05): overlay, Escape to close, focus on open,
 * scroll lock, labelled by its heading.
 * ------------------------------------------------------------------------- */
export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  width = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  width?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Escape closes; focus moves into the panel on open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previous?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink/40 transition-opacity duration-150"
        aria-hidden="true"
        onClick={onClose}
      />
      {/* Panel */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        className={`relative z-10 w-full ${width} rounded-t-lg border border-border bg-background shadow-[0_16px_48px_-12px_rgba(10,10,10,0.3)] outline-none sm:rounded-lg`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <h2 id="modal-title" className="text-base font-semibold text-ink">
              {title}
            </h2>
            {description && <p className="mt-1 text-sm text-muted">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="-mr-1.5 -mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-surface hover:text-ink"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
        <div className="px-5 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-5 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------------------
 * Toast notifications (FR-UI-06): transient success/error feedback.
 * ------------------------------------------------------------------------- */
export type ToastTone = 'success' | 'error' | 'info';

export interface ToastItem {
  id: number;
  tone: ToastTone;
  message: string;
}

interface ToastContextValue {
  toasts: ToastItem[];
  push: (message: string, tone?: ToastTone) => void;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let toastSeq = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message: string, tone: ToastTone = 'info') => {
      const id = ++toastSeq;
      setToasts((list) => [...list, { id, tone, message }]);
      // Errors linger a little longer so they can be read.
      setTimeout(() => dismiss(id), tone === 'error' ? 7000 : 4500);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toasts, push, dismiss }), [toasts, push, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Live region so screen readers announce new toasts. */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:inset-x-auto sm:right-4 sm:items-end"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tone === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-md border px-4 py-3 text-sm shadow-[0_8px_24px_-8px_rgba(10,10,10,0.25)] ${
              toast.tone === 'success'
                ? 'border-success/25 bg-success/5 text-ink'
                : toast.tone === 'error'
                  ? 'border-danger/25 bg-danger/5 text-ink'
                  : 'border-border bg-background text-ink'
            }`}
          >
            <span className="mt-0.5 shrink-0">
              {toast.tone === 'success' ? (
                <CheckCircle2 size={15} className="text-success" aria-hidden="true" />
              ) : toast.tone === 'error' ? (
                <AlertTriangle size={15} className="text-danger" aria-hidden="true" />
              ) : (
                <Info size={15} className="text-accent" aria-hidden="true" />
              )}
            </span>
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="-mr-1 shrink-0 rounded p-0.5 text-muted transition-colors duration-150 hover:text-ink"
            >
              <X size={13} aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

/* ---------------------------------------------------------------------------
 * Table (FR-UI-07): consistent header/cell rhythm for list screens.
 * ------------------------------------------------------------------------- */
export function Table({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-left">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="border-b border-border bg-surface">
      <tr className="text-xs font-medium uppercase tracking-wide text-muted">{children}</tr>
    </thead>
  );
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-border">{children}</tbody>;
}

export function TH({
  children,
  className = '',
}: {
  children?: ReactNode;
  className?: string;
}) {
  return <th className={`px-5 py-3 ${className}`}>{children}</th>;
}

export function TD({
  children,
  className = '',
}: {
  children?: ReactNode;
  className?: string;
}) {
  return <td className={`px-5 py-3.5 text-sm ${className}`}>{children}</td>;
}

/* ---------------------------------------------------------------------------
 * Small formatting helpers shared by the vault screens
 * ------------------------------------------------------------------------- */

/** Human file size: 1.2 MB, 840 KB, 12 B. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`;
}

/** Short date: 4 Dec 2026 */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Date + time: 4 Dec 2026, 14:32 */
export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Days from now (negative = past). Null-safe. */
export function daysUntil(value: string | Date | null | undefined): number | null {
  if (!value) return null;
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return null;
  const ms = date.getTime() - Date.now();
  return Math.ceil(ms / (24 * 60 * 60 * 1000));
}
