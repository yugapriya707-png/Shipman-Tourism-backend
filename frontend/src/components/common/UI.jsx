import React from 'react';
import { FiX, FiChevronLeft, FiChevronRight, FiAlertCircle, FiCheckCircle, FiInfo } from 'react-icons/fi';

export function Spinner({ size = 'md', text = '' }) {
  const sizes = { sm: 'h-4 w-4 border-2', md: 'h-8 w-8 border-3', lg: 'h-12 w-12 border-4' };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-8">
      <div
        className={`${sizes[size] || sizes.md} animate-spin rounded-full border-ocean-500 border-t-transparent`}
        style={{ borderWidth: size === 'sm' ? 2 : size === 'lg' ? 4 : 3 }}
      />
      {text && <p className="text-sm font-medium text-slate-500">{text}</p>}
    </div>
  );
}

const BADGE_STYLES = {
  Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-ocean-50 text-ocean-700 border-ocean-200',
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Fully Paid': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Payment Approved': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Payment Submitted': 'bg-cyan-50 text-cyan-700 border-cyan-200',
  'Under Verification': 'bg-sky-50 text-sky-700 border-sky-200',
  'Payment Pending': 'bg-amber-50 text-amber-700 border-amber-200',
  'Payment Rejected': 'bg-rose-50 text-rose-700 border-rose-200',
  'Advance Paid': 'bg-ocean-50 text-ocean-700 border-ocean-200',
  'Partially Paid': 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'In Progress': 'bg-sky-50 text-sky-700 border-sky-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'Cancellation Requested': 'bg-orange-50 text-orange-700 border-orange-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Failed: 'bg-rose-50 text-rose-700 border-rose-200',
  Maintenance: 'bg-amber-50 text-amber-700 border-amber-200',
  Booked: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  Refunded: 'bg-purple-50 text-purple-700 border-purple-200',
  Collected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  New: 'bg-brandOrange-50 text-brandOrange-700 border-brandOrange-200',
  Resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export function StatusBadge({ status, className = '' }) {
  const style = BADGE_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style} ${className}`}
    >
      {status || 'Unknown'}
    </span>
  );
}

export function Alert({ type = 'info', message, onClose, className = '' }) {
  if (!message) return null;
  const styles = {
    error: 'bg-rose-50 border-rose-200 text-rose-800',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    info: 'bg-ocean-50 border-ocean-200 text-ocean-800',
  };
  const Icon = type === 'error' ? FiAlertCircle : type === 'success' ? FiCheckCircle : FiInfo;
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${styles[type]} ${className}`}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">{message}</div>
      {onClose && (
        <button type="button" onClick={onClose} className="shrink-0 opacity-70 hover:opacity-100">
          <FiX className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function Modal({ open, onClose, title, children, size = 'lg' }) {
  if (!open) return null;
  const widths = {
    sm: 'max-w-md',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/60 p-4 backdrop-blur-sm">
      <div className={`relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ${widths[size] || widths.lg}`}>
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h3 className="text-lg font-bold text-navy-900">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-navy-900"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

export function Pagination({ meta, onPageChange }) {
  if (!meta || meta.totalPages <= 1) return null;
  const { page, totalPages, total } = meta;
  return (
    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-sm text-slate-600">
      <span>
        Showing page <strong>{page}</strong> of <strong>{totalPages}</strong> ({total} records)
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          <FiChevronLeft /> Prev
        </button>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          Next <FiChevronRight />
        </button>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      {Icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-ocean-50 text-ocean-600">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h4 className="text-lg font-bold text-navy-900">{title}</h4>
      {description && <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
