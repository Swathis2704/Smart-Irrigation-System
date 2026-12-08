import { Badge } from './Badge';
import { Card } from './Card';

export function StatCard({
  label,
  value,
  unit,
  helper,
  icon: Icon,
  statusText,
  statusVariant = 'success',
  isDemo = false,
}) {
  return (
    <Card interactive className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-agri-50 text-agri-800 border border-agri-100">
          {Icon && <Icon className="h-5 w-5" />}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {isDemo && <Badge variant="demo">DEMO</Badge>}
          {statusText && <Badge variant={statusVariant}>{statusText}</Badge>}
        </div>
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        <div className="mt-1 flex items-baseline gap-1.5">
          <span className="font-display text-2xl font-bold text-slate-900">{value}</span>
          {unit && <span className="text-sm font-medium text-slate-500">{unit}</span>}
        </div>
        {helper && <p className="mt-1.5 text-xs text-slate-500">{helper}</p>}
      </div>
    </Card>
  );
}
