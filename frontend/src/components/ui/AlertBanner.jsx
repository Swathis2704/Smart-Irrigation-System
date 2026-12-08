import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';

const TONE_CLASSES = {
  success: 'border-agri-200 bg-agri-50 text-agri-950',
  error: 'border-red-200 bg-red-50 text-red-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-950',
  info: 'border-sky-200 bg-sky-50 text-sky-950',
};

const TONE_ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

export function AlertBanner({ tone = 'info', title, message, onDismiss, className = '' }) {
  const Icon = TONE_ICONS[tone] || Info;
  const classes = TONE_CLASSES[tone] || TONE_CLASSES.info;

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${classes} ${className}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          {title && <p className="font-semibold">{title}</p>}
          {message && <p className={title ? 'mt-0.5 opacity-90' : ''}>{message}</p>}
        </div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded-md p-0.5 opacity-70 transition hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
