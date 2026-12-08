import { CalendarClock, Edit3, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';

export function SchedulingPage() {
  const { fields, schedules, setSchedules, tankLevelPct } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [simulateSafetyBlock, setSimulateSafetyBlock] = useState(false);
  const [banner, setBanner] = useState(null);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    fieldId: fields[0]?.id || '',
    frequency: 'Daily',
    startTime: '06:00',
    durationMins: 30,
    priority: 1,
    active: true,
  });

  const openCreate = () => {
    setEditingId(null);
    setErrors({});
    setForm({
      fieldId: fields[0]?.id || '',
      frequency: 'Daily',
      startTime: '06:00',
      durationMins: 30,
      priority: 1,
      active: true,
    });
    setShowForm(true);
  };

  const openEdit = (sch) => {
    setEditingId(sch.id);
    setErrors({});
    setForm({
      fieldId: sch.fieldId,
      frequency: sch.frequency,
      startTime: sch.startTime,
      durationMins: sch.durationMins,
      priority: sch.priority,
      active: sch.active,
    });
    setShowForm(true);
  };

  const validate = () => {
    const next = {};
    if (!form.fieldId) next.fieldId = 'Select a field zone.';
    if (!form.startTime) next.startTime = 'Start time is required.';
    const dur = Number(form.durationMins);
    if (Number.isNaN(dur) || dur < 5 || dur > 120) {
      next.durationMins = 'Duration limit must be between 5 and 120 minutes.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const fld = fields.find((f) => f.id === form.fieldId);
    const payload = {
      id: editingId || `sch-${Date.now()}`,
      fieldId: form.fieldId,
      fieldName: fld ? `${fld.fieldName} (${fld.zoneLabel})` : 'Field Zone',
      crop: fld ? fld.crop : 'Configured Crop',
      frequency: form.frequency,
      startTime: form.startTime,
      durationMins: Number(form.durationMins),
      priority: Number(form.priority),
      active: form.active,
      overrideStatus: 'Ready — Subject to live safety checks',
    };

    if (editingId) {
      setSchedules((prev) => prev.map((s) => (s.id === editingId ? payload : s)));
      setBanner({ tone: 'success', title: 'Schedule Updated', message: `Saved schedule for ${payload.fieldName}.` });
    } else {
      setSchedules((prev) => [...prev, payload]);
      setBanner({ tone: 'success', title: 'Schedule Created', message: `Added ${payload.frequency} schedule at ${payload.startTime}.` });
    }
    setShowForm(false);
    setEditingId(null);
  };

  const toggleActive = (id) => {
    setSchedules((prev) =>
      prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s))
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Irrigation Scheduling"
        subtitle="Configure field-wise daily or custom irrigation windows with duration caps and automatic safety overrides."
        badge={<Badge variant="demo">DEMO SCHEDULES</Badge>}
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSimulateSafetyBlock((b) => !b)}
              className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-surface-muted"
            >
              {simulateSafetyBlock ? 'Clear Safety Override Sim' : 'Simulate Safety Override'}
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-agri-800 px-4 py-2 text-xs font-semibold text-white hover:bg-agri-700"
            >
              <Plus className="h-4 w-4" />
              New Schedule
            </button>
          </div>
        }
      />

      {simulateSafetyBlock && (
        <AlertBanner
          tone="warning"
          title="Safety Override Active (Simulated)"
          message={`Tank level (${tankLevelPct}%) or rain/soil saturation condition triggered an override. Scheduled cycles will pause until safety conditions clear.`}
        />
      )}

      {banner && (
        <AlertBanner
          tone={banner.tone}
          title={banner.title}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      {showForm && (
        <Card>
          <CardHeader title={editingId ? 'Edit Schedule' : 'Create Irrigation Schedule'} />
          <CardContent>
            <form onSubmit={handleSave} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FormField label="Field Zone" htmlFor="sch-field" required error={errors.fieldId}>
                <select
                  id="sch-field"
                  value={form.fieldId}
                  onChange={(e) => setForm({ ...form, fieldId: e.target.value })}
                  className={INPUT_CLASSES}
                >
                  {fields.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.zoneLabel} — {f.fieldName}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Frequency" htmlFor="sch-freq">
                <select
                  id="sch-freq"
                  value={form.frequency}
                  onChange={(e) => setForm({ ...form, frequency: e.target.value })}
                  className={INPUT_CLASSES}
                >
                  <option value="Daily">Daily</option>
                  <option value="Daily (Morning & Evening)">Daily (Morning &amp; Evening)</option>
                  <option value="Mon, Wed, Fri">Mon, Wed, Fri</option>
                  <option value="Tue, Thu, Sat">Tue, Thu, Sat</option>
                </select>
              </FormField>

              <FormField label="Start Time" htmlFor="sch-time" required error={errors.startTime}>
                <input
                  id="sch-time"
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField
                label="Duration Limit (mins)"
                htmlFor="sch-dur"
                required
                error={errors.durationMins}
              >
                <input
                  id="sch-dur"
                  type="number"
                  value={form.durationMins}
                  onChange={(e) => setForm({ ...form, durationMins: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
                <button
                  type="submit"
                  className="rounded-xl bg-agri-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-agri-700"
                >
                  Save Schedule
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-surface-border bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-surface-muted"
                >
                  Cancel
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {schedules.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No irrigation schedules configured"
          description="Create a field-wise schedule to automate timed watering within safety boundaries."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-xl bg-agri-800 px-4 py-2 text-xs font-semibold text-white hover:bg-agri-700"
            >
              New Schedule
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {schedules.map((sch) => (
            <Card key={sch.id} className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">{sch.fieldName}</h3>
                  <p className="text-xs text-slate-500">{sch.crop}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleActive(sch.id)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    sch.active
                      ? 'bg-agri-100 text-agri-800'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {sch.active ? 'Active' : 'Paused'}
                </button>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <dt className="text-slate-500">Frequency</dt>
                  <dd className="font-semibold text-slate-900">{sch.frequency}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Time &amp; Limit</dt>
                  <dd className="font-semibold text-slate-900">
                    {sch.startTime} · {sch.durationMins} mins
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface-muted p-2.5 text-[11px] text-slate-700">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-agri-700" />
                <span>
                  {simulateSafetyBlock
                    ? 'Overridden — Safety condition active (Simulation)'
                    : sch.overrideStatus}
                </span>
              </div>

              <div className="mt-4 flex justify-end gap-1.5 border-t border-surface-border pt-3">
                <button
                  type="button"
                  onClick={() => openEdit(sch)}
                  aria-label={`Edit schedule for ${sch.fieldName}`}
                  className="rounded-lg border border-surface-border p-1.5 text-slate-600 hover:bg-surface-muted"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(sch)}
                  aria-label={`Delete schedule for ${sch.fieldName}`}
                  className="rounded-lg border border-surface-border p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Schedule"
        description={`Remove schedule for "${deleteTarget?.fieldName}"?`}
        confirmLabel="Delete"
        confirmColor="error"
        onConfirm={() => {
          setSchedules((prev) => prev.filter((s) => s.id !== deleteTarget.id));
          setDeleteTarget(null);
        }}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
