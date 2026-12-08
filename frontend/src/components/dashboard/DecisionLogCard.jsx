import { CheckCircle2, Clock, PauseCircle, PlayCircle } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Card, CardContent, CardHeader } from '../ui/Card';

const ACTION_META = {
  PUMP_START: { icon: PlayCircle, variant: 'success' },
  POSTPONED: { icon: PauseCircle, variant: 'warning' },
  PUMP_STOP: { icon: CheckCircle2, variant: 'info' },
  SAFETY_CHECK: { icon: CheckCircle2, variant: 'neutral' },
};

export function DecisionLogCard({ logs, title }) {
  return (
    <Card>
      <CardHeader
        title={title}
        subtitle="Rule-based decision trace with human-readable explanations"
        action={<Badge variant="demo">DEMO LOGS</Badge>}
      />
      <CardContent className="divide-y divide-surface-border p-0">
        {logs.map((item) => {
          const meta = ACTION_META[item.action] || ACTION_META.SAFETY_CHECK;
          const Icon = meta.icon;
          return (
            <div key={item.id} className="flex items-start gap-3.5 px-5 py-4">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-muted text-agri-800">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{item.zone}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant={meta.variant}>{item.badge}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <Clock className="h-3 w-3" />
                      {item.timestamp}
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.reason}</p>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
