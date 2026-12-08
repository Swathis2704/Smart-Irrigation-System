import { FlaskConical, Radio } from 'lucide-react';
import { Badge } from './Badge';

export function DataSourceBanner({ mode = 'DEMO', title, description }) {
  const isDemo = mode === 'DEMO';

  return (
    <div
      role="status"
      className={`flex flex-col gap-2 rounded-card border px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
        isDemo
          ? 'border-amber-200 bg-amber-50/80 text-amber-950'
          : 'border-agri-200 bg-agri-50 text-agri-950'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            isDemo ? 'bg-amber-100 text-amber-800' : 'bg-agri-100 text-agri-800'
          }`}
        >
          {isDemo ? <FlaskConical className="h-4 w-4" /> : <Radio className="h-4 w-4" />}
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold">{title}</span>
            <Badge variant={isDemo ? 'demo' : 'success'}>
              {isDemo ? 'DEMO DATA' : 'LIVE HARDWARE'}
            </Badge>
          </div>
          {description && <p className="mt-0.5 text-xs opacity-85">{description}</p>}
        </div>
      </div>
    </div>
  );
}
