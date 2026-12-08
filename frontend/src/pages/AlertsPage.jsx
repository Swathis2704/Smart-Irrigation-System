import { Bell, CheckCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';

const SEVERITY_MAP = {
  critical: 'danger',
  warning: 'warning',
  info: 'info',
  success: 'success',
};

export function AlertsPage() {
  const { alerts, setAlerts, unreadAlertsCount } = useApp();
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = useMemo(() => {
    return alerts.filter((a) => {
      if (severityFilter !== 'ALL' && a.severity !== severityFilter) return false;
      if (statusFilter === 'UNREAD' && !a.unread) return false;
      if (statusFilter === 'READ' && a.unread) return false;
      return true;
    });
  }, [alerts, severityFilter, statusFilter]);

  const toggleRead = (id) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, unread: !a.unread } : a)));
  };

  const markAllRead = () => {
    setAlerts((prev) => prev.map((a) => ({ ...a, unread: false })));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Alerts & Notifications"
        subtitle="Track moisture deficits, rain pauses, tank cutoffs, abnormal flow, and ESP32 offline events."
        badge={<Badge variant="demo">{unreadAlertsCount} Unread (Demo)</Badge>}
        actions={
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadAlertsCount === 0}
            className="inline-flex items-center gap-1.5 rounded-xl bg-agri-800 px-4 py-2 text-xs font-semibold text-white hover:bg-agri-700 disabled:opacity-50"
          >
            <CheckCheck className="h-4 w-4" />
            Mark All Read
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter alerts by severity"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-800"
        >
          <option value="ALL">All Severities</option>
          <option value="critical">Critical</option>
          <option value="warning">Warning</option>
          <option value="info">Info</option>
          <option value="success">Success</option>
        </select>

        <select
          aria-label="Filter alerts by read status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-800"
        >
          <option value="ALL">All Statuses</option>
          <option value="UNREAD">Unread Only</option>
          <option value="READ">Read Only</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="No alerts match these filters"
          description="Try switching back to All Severities or All Statuses."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((alert) => (
            <Card
              key={alert.id}
              className={`p-4 ${alert.unread ? 'border-l-4 border-l-agri-700' : 'opacity-85'}`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={SEVERITY_MAP[alert.severity] || 'neutral'}>
                      {alert.severity.toUpperCase()}
                    </Badge>
                    <Badge variant="neutral">{alert.category}</Badge>
                    {alert.unread && <Badge variant="warning">Unread</Badge>}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{alert.title}</h3>
                  <p className="text-xs text-slate-600">{alert.detail}</p>
                  <p className="text-[11px] text-slate-400">
                    {alert.fieldName} · {alert.time}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleRead(alert.id)}
                  className="shrink-0 rounded-xl border border-surface-border bg-surface-muted px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200/70"
                >
                  {alert.unread ? 'Mark Read' : 'Mark Unread'}
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
