'use client';
import clsx from 'clsx';
import { X, Loader2 } from 'lucide-react';
import { ReactNode, ButtonHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes, SelectHTMLAttributes } from 'react';

// ─── Badge ───────────────────────────────────────────────────────────────────
export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium uppercase tracking-wide', `status-${status}`)}
    >
      {status}
    </span>
  );
}

// ─── Button ──────────────────────────────────────────────────────────────────
type BtnVariant = 'primary' | 'ghost' | 'danger' | 'success' | 'outline';
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
  size?: 'sm' | 'md';
  loading?: boolean;
  icon?: ReactNode;
}

const btnStyles: Record<BtnVariant, string> = {
  primary: 'bg-accent text-white hover:opacity-90 border-transparent shadow-[0_0_12px_var(--accent-glow)]',
  ghost: 'bg-transparent text-muted hover:text-text hover:bg-surface-2 border-transparent',
  danger: 'bg-transparent text-danger hover:bg-danger-dim border-danger/30 hover:border-danger/60',
  success: 'bg-transparent text-success hover:bg-success-dim border-success/30 hover:border-success/60',
  outline: 'bg-transparent text-text hover:bg-surface-2 border-border hover:border-border-hover',
};

export function Button({
  variant = 'outline',
  size = 'md',
  loading,
  icon,
  children,
  className,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={clsx(
        'inline-flex items-center gap-1.5 font-medium rounded-lg border transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-sm',
        btnStyles[variant],
        className,
      )}
      style={{ fontFamily: 'var(--font-body)' }}
    >
      {loading ? <Loader2 size={13} className="animate-spin" /> : icon}
      {children}
    </button>
  );
}

// ─── Card ────────────────────────────────────────────────────────────────────
export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={clsx('rounded-xl p-5', className)}
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      {children}
    </div>
  );
}

// ─── Page Header ─────────────────────────────────────────────────────────────
export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <h1
          className="text-2xl font-bold leading-tight"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

// ─── Modal ───────────────────────────────────────────────────────────────────
export function Modal({
  open,
  onClose,
  title,
  children,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  if (!open) return null;
  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' };
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={clsx('w-full rounded-2xl animate-fade-in', widths[size])}
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <h2
            className="text-base font-semibold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--text)' }}
          >
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg transition-colors hover:bg-surface-2"
            style={{ color: 'var(--muted)' }}
          >
            <X size={16} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// ─── Form Fields ──────────────────────────────────────────────────────────────
const fieldBase =
  'w-full rounded-lg px-3 py-2.5 text-sm transition-colors outline-none';
const fieldStyle = {
  background: 'var(--surface-2)',
  border: '1px solid var(--border)',
  color: 'var(--text)',
  fontFamily: 'var(--font-body)',
};
const fieldFocusClass = 'focus:ring-1 focus:ring-accent';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
}

export function Input({
  label,
  hint,
  error,
  required,
  className,
  ...props
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium" style={{ color: 'var(--muted)', fontFamily: 'var(--font-display)' }}>
        {label}
        {required && <span style={{ color: 'var(--accent)' }}> *</span>}
      </label>
      <input
        {...props}
        className={clsx(fieldBase, fieldFocusClass, className)}
        style={{ ...fieldStyle, borderColor: error ? 'var(--danger)' : undefined }}
      />
      {hint && !error && <p className="text-xs" style={{ color: 'var(--muted)' }}>{hint}</p>}
      {error && <p className="text-xs" style={{ color: 'var(--danger)' }}>{error}</p>}
    </div>
  );
}

export function Textarea({
  label,
  hint,
  error,
  required,
  rows = 4,
  className,
  ...props
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium" style={{ color: 'var(--muted)', fontFamily: 'var(--font-display)' }}>
        {label}
        {required && <span style={{ color: 'var(--accent)' }}> *</span>}
      </label>
      <textarea
        {...props}
        rows={rows}
        className={clsx(fieldBase, fieldFocusClass, 'resize-none', className)}
        style={{ ...fieldStyle, borderColor: error ? 'var(--danger)' : undefined }}
      />
      {hint && !error && <p className="text-xs" style={{ color: 'var(--muted)' }}>{hint}</p>}
      {error && <p className="text-xs" style={{ color: 'var(--danger)' }}>{error}</p>}
    </div>
  );
}

export function Select({
  label,
  hint,
  error,
  required,
  className,
  children,
  ...props
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-medium" style={{ color: 'var(--muted)', fontFamily: 'var(--font-display)' }}>
        {label}
        {required && <span style={{ color: 'var(--accent)' }}> *</span>}
      </label>
      <select
        {...props}
        className={clsx(fieldBase, fieldFocusClass, className)}
        style={{ ...fieldStyle, borderColor: error ? 'var(--danger)' : undefined }}
      >
        {children}
      </select>
      {hint && !error && <p className="text-xs" style={{ color: 'var(--muted)' }}>{hint}</p>}
      {error && <p className="text-xs" style={{ color: 'var(--danger)' }}>{error}</p>}
    </div>
  );
}

// ─── Spinner ─────────────────────────────────────────────────────────────────
export function Spinner({ size = 20 }: { size?: number }) {
  return (
    <div className="flex items-center justify-center py-12">
      <Loader2 size={size} className="animate-spin" style={{ color: 'var(--accent)' }} />
    </div>
  );
}

// ─── Empty State ─────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, description }: { icon: ReactNode; title: string; description?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="mb-3 opacity-30" style={{ color: 'var(--muted)' }}>{icon}</div>
      <p className="text-sm font-medium" style={{ color: 'var(--muted)' }}>{title}</p>
      {description && <p className="text-xs mt-1" style={{ color: 'var(--muted-2)' }}>{description}</p>}
    </div>
  );
}

// ─── Stat Card ───────────────────────────────────────────────────────────────
export function StatCard({ label, value, icon, color }: { label: string; value: ReactNode; icon: ReactNode; color?: string }) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest mb-2" style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            {label}
          </p>
          <div className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)', color: color || 'var(--text)' }}>
            {value}
          </div>
        </div>
        <div className="p-2 rounded-lg" style={{ background: 'var(--surface-2)', color: color || 'var(--muted)' }}>
          {icon}
        </div>
      </div>
    </Card>
  );
}
