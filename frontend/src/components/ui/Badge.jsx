const VARIANT_STYLES = {
  success: 'bg-agri-100 text-agri-800 border-agri-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  danger: 'bg-red-50 text-red-700 border-red-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  demo: 'bg-amber-100 text-amber-900 border-amber-300',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${styles} ${className}`}
    >
      {children}
    </span>
  );
}
