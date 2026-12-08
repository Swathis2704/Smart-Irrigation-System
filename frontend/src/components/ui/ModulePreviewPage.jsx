import { ArrowRight, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './Badge';
import { Card, CardContent, CardHeader } from './Card';
import { PageHeader } from './PageHeader';

export function ModulePreviewPage({
  title,
  subtitle,
  phaseLabel = 'Planned in Phase 2',
  icon: Icon = Layers,
  capabilities = [],
  architectureNotes = '',
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        subtitle={subtitle}
        badge={<Badge variant="info">{phaseLabel}</Badge>}
        actions={
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-surface-muted"
          >
            Back to Dashboard
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <Card>
        <CardHeader
          title="Module Scope & Planned Capabilities"
          subtitle="Navigation route and design system container ready for Phase 2–5 implementation."
        />
        <CardContent className="space-y-5">
          <div className="flex items-start gap-3.5 rounded-xl border border-agri-100 bg-agri-50/60 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-agri-800 text-white">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-agri-950">Architecture Readiness</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                {architectureNotes ||
                  'This view is integrated into the responsive sidebar, React Router navigation, and Tailwind + MUI theme system. Interactive forms, FastAPI endpoints, and live MQTT streams will be connected progressively in upcoming phases.'}
              </p>
            </div>
          </div>

          {capabilities.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {capabilities.map((cap) => (
                <div
                  key={cap.title}
                  className="rounded-xl border border-surface-border bg-surface-muted/60 p-4"
                >
                  <p className="text-sm font-semibold text-slate-900">{cap.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{cap.description}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
