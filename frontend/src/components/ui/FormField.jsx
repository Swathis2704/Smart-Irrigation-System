export function FormField({
  label,
  htmlFor,
  error,
  helper,
  required = false,
  children,
  className = '',
}) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="block text-xs font-semibold text-slate-700">
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
      )}
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p className="mt-1 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : helper ? (
        <p className="mt-1 text-[11px] text-slate-500">{helper}</p>
      ) : null}
    </div>
  );
}

export const INPUT_CLASSES =
  'w-full rounded-xl border border-surface-border bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition placeholder:text-slate-400 focus:border-agri-600 focus:outline-none focus:ring-2 focus:ring-agri-600/20 disabled:bg-slate-100 disabled:text-slate-500';
