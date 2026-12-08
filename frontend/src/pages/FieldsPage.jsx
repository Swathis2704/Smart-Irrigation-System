import { Edit3, MapPin, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';
import { GROWTH_STAGES, SOIL_TYPES } from '../data/demoPhase2Data';

export function FieldsPage() {
  const { farms, fields, setFields, crops, devices } = useApp();
  const [farmFilter, setFarmFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [banner, setBanner] = useState(null);
  const [errors, setErrors] = useState({});

  const defaultCrop = crops[0];
  const [form, setForm] = useState({
    farmId: farms[0]?.id || '',
    zoneLabel: '',
    fieldName: '',
    areaAcres: '',
    cropId: defaultCrop?.id || '',
    soilType: 'Loamy',
    growthStage: GROWTH_STAGES[1],
    minThreshold: defaultCrop?.minThreshold ?? 45,
    targetMin: defaultCrop?.targetMin ?? 50,
    targetMax: defaultCrop?.targetMax ?? 68,
    maxThreshold: defaultCrop?.maxThreshold ?? 75,
    deviceId: devices[0]?.deviceId || '',
    mode: 'AUTO',
    priority: 1,
  });

  const visibleFields = useMemo(() => {
    if (farmFilter === 'ALL') return fields;
    return fields.filter((fld) => fld.farmId === farmFilter);
  }, [fields, farmFilter]);

  const handleCropChange = (cropId) => {
    const selectedCrop = crops.find((c) => c.id === cropId);
    setForm((prev) => ({
      ...prev,
      cropId,
      minThreshold: selectedCrop ? selectedCrop.minThreshold : prev.minThreshold,
      targetMin: selectedCrop ? selectedCrop.targetMin : prev.targetMin,
      targetMax: selectedCrop ? selectedCrop.targetMax : prev.targetMax,
      maxThreshold: selectedCrop ? selectedCrop.maxThreshold : prev.maxThreshold,
    }));
  };

  const openCreate = () => {
    setEditingId(null);
    setErrors({});
    setForm({
      farmId: farms[0]?.id || '',
      zoneLabel: `Zone ${String.fromCharCode(65 + fields.length)}`,
      fieldName: '',
      areaAcres: '',
      cropId: defaultCrop?.id || '',
      soilType: 'Loamy',
      growthStage: GROWTH_STAGES[1],
      minThreshold: defaultCrop?.minThreshold ?? 45,
      targetMin: defaultCrop?.targetMin ?? 50,
      targetMax: defaultCrop?.targetMax ?? 68,
      maxThreshold: defaultCrop?.maxThreshold ?? 75,
      deviceId: devices[0]?.deviceId || '',
      mode: 'AUTO',
      priority: 1,
    });
    setShowForm(true);
  };

  const openEdit = (field) => {
    setEditingId(field.id);
    setErrors({});
    setForm({
      farmId: field.farmId,
      zoneLabel: field.zoneLabel,
      fieldName: field.fieldName,
      areaAcres: String(field.areaAcres),
      cropId: field.cropId,
      soilType: field.soilType,
      growthStage: field.growthStage,
      minThreshold: field.minThreshold,
      targetMin: field.targetRange[0],
      targetMax: field.targetRange[1],
      maxThreshold: field.maxThreshold,
      deviceId: field.deviceId,
      mode: field.mode,
      priority: field.priority,
    });
    setShowForm(true);
  };

  const validate = () => {
    const next = {};
    if (!form.farmId) next.farmId = 'Select a parent farm.';
    if (form.zoneLabel.trim().length < 2) next.zoneLabel = 'Zone label is required.';
    if (form.fieldName.trim().length < 3) next.fieldName = 'Field name must be 3+ characters.';
    if (!form.areaAcres || Number(form.areaAcres) <= 0) {
      next.areaAcres = 'Enter area > 0 acres.';
    }
    const min = Number(form.minThreshold);
    const tMin = Number(form.targetMin);
    const tMax = Number(form.targetMax);
    const max = Number(form.maxThreshold);
    if (!(min < tMin && tMin < tMax && tMax <= max && min >= 5 && max <= 98)) {
      next.minThreshold = 'Thresholds must satisfy: Min < Target Min < Target Max <= Max.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const selectedCrop = crops.find((c) => c.id === form.cropId);
    const linkedDevice = devices.find((d) => d.deviceId === form.deviceId);
    const existing = fields.find((f) => f.id === editingId);

    const payload = {
      id: editingId || `zone-${Date.now()}`,
      farmId: form.farmId,
      zoneLabel: form.zoneLabel.trim(),
      fieldName: form.fieldName.trim(),
      areaAcres: Number(form.areaAcres),
      cropId: form.cropId,
      crop: selectedCrop ? selectedCrop.name : 'Custom Crop',
      growthStage: form.growthStage,
      soilType: form.soilType,
      moisturePct: existing?.moisturePct ?? 52,
      minThreshold: Number(form.minThreshold),
      targetRange: [Number(form.targetMin), Number(form.targetMax)],
      maxThreshold: Number(form.maxThreshold),
      pumpStatus: existing?.pumpStatus ?? 'OFF',
      mode: form.mode,
      priority: Number(form.priority),
      flowRateLpm: existing?.flowRateLpm ?? 0,
      waterUsedTodayL: existing?.waterUsedTodayL ?? 0,
      deviceId: form.deviceId,
      deviceOnline: linkedDevice ? linkedDevice.online : true,
      lastSync: linkedDevice ? 'Synced (Demo)' : 'Unassigned',
      maxRuntimeMins: existing?.maxRuntimeMins ?? 40,
      maxSessionLitres: existing?.maxSessionLitres ?? 1500,
      decisionReason:
        existing?.decisionReason ?? 'Field configured. Awaiting scheduled or threshold check.',
      isDemo: true,
    };

    if (editingId) {
      setFields((prev) => prev.map((f) => (f.id === editingId ? payload : f)));
      setBanner({
        tone: 'success',
        title: 'Field Updated',
        message: `${payload.zoneLabel} (${payload.fieldName}) configuration saved locally.`,
      });
    } else {
      setFields((prev) => [...prev, payload]);
      setBanner({
        tone: 'success',
        title: 'Field Zone Added',
        message: `${payload.zoneLabel} (${payload.fieldName}) added with crop-specific thresholds.`,
      });
    }
    setShowForm(false);
    setEditingId(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setFields((prev) => prev.filter((f) => f.id !== deleteTarget.id));
    setBanner({
      tone: 'warning',
      title: 'Field Deleted',
      message: `${deleteTarget.zoneLabel} — ${deleteTarget.fieldName} removed from workspace.`,
    });
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Field & Zone Management"
        subtitle="Configure multiple fields per farm with independent crops, soil thresholds, priorities, and ESP32 nodes."
        badge={<Badge variant="demo">DEMO DATA</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter fields by farm"
              value={farmFilter}
              onChange={(e) => setFarmFilter(e.target.value)}
              className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-800"
            >
              <option value="ALL">All Farms ({fields.length})</option>
              {farms.map((farm) => (
                <option key={farm.id} value={farm.id}>
                  {farm.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-agri-800 px-4 py-2 text-xs font-semibold text-white hover:bg-agri-700"
            >
              <Plus className="h-4 w-4" />
              Add Field Zone
            </button>
          </div>
        }
      />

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
          <CardHeader
            title={editingId ? 'Edit Field Zone' : 'Create Field Zone'}
            subtitle="Selecting a crop loads recommended agronomic defaults; customize to match local soil."
          />
          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FormField label="Parent Farm" htmlFor="fld-farm" required error={errors.farmId}>
                <select
                  id="fld-farm"
                  value={form.farmId}
                  onChange={(e) => setForm({ ...form, farmId: e.target.value })}
                  className={INPUT_CLASSES}
                >
                  {farms.map((farm) => (
                    <option key={farm.id} value={farm.id}>
                      {farm.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Zone Label" htmlFor="fld-zone" required error={errors.zoneLabel}>
                <input
                  id="fld-zone"
                  value={form.zoneLabel}
                  onChange={(e) => setForm({ ...form, zoneLabel: e.target.value })}
                  placeholder="Zone A"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Field Name" htmlFor="fld-name" required error={errors.fieldName}>
                <input
                  id="fld-name"
                  value={form.fieldName}
                  onChange={(e) => setForm({ ...form, fieldName: e.target.value })}
                  placeholder="North Tomato Plot"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Area (Acres)" htmlFor="fld-area" required error={errors.areaAcres}>
                <input
                  id="fld-area"
                  type="number"
                  step="0.1"
                  value={form.areaAcres}
                  onChange={(e) => setForm({ ...form, areaAcres: e.target.value })}
                  placeholder="3.5"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Crop Type" htmlFor="fld-crop">
                <select
                  id="fld-crop"
                  value={form.cropId}
                  onChange={(e) => handleCropChange(e.target.value)}
                  className={INPUT_CLASSES}
                >
                  {crops.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Soil Type" htmlFor="fld-soil">
                <select
                  id="fld-soil"
                  value={form.soilType}
                  onChange={(e) => setForm({ ...form, soilType: e.target.value })}
                  className={INPUT_CLASSES}
                >
                  {SOIL_TYPES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Growth Stage" htmlFor="fld-stage">
                <select
                  id="fld-stage"
                  value={form.growthStage}
                  onChange={(e) => setForm({ ...form, growthStage: e.target.value })}
                  className={INPUT_CLASSES}
                >
                  {GROWTH_STAGES.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Assigned ESP32 Device" htmlFor="fld-device">
                <select
                  id="fld-device"
                  value={form.deviceId}
                  onChange={(e) => setForm({ ...form, deviceId: e.target.value })}
                  className={INPUT_CLASSES}
                >
                  {devices.map((d) => (
                    <option key={d.id} value={d.deviceId}>
                      {d.deviceId} ({d.name})
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField
                label="Min Moisture (%)"
                htmlFor="fld-min"
                error={errors.minThreshold}
              >
                <input
                  id="fld-min"
                  type="number"
                  value={form.minThreshold}
                  onChange={(e) => setForm({ ...form, minThreshold: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Target Min (%)" htmlFor="fld-tmin">
                <input
                  id="fld-tmin"
                  type="number"
                  value={form.targetMin}
                  onChange={(e) => setForm({ ...form, targetMin: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Target Max (%)" htmlFor="fld-tmax">
                <input
                  id="fld-tmax"
                  type="number"
                  value={form.targetMax}
                  onChange={(e) => setForm({ ...form, targetMax: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Zone Priority & Mode" htmlFor="fld-priority">
                <div className="flex gap-2">
                  <select
                    id="fld-priority"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className={INPUT_CLASSES}
                  >
                    <option value={1}>Priority 1 (High)</option>
                    <option value={2}>Priority 2 (Normal)</option>
                    <option value={3}>Priority 3 (Low)</option>
                  </select>
                  <select
                    aria-label="Irrigation Mode"
                    value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })}
                    className={INPUT_CLASSES}
                  >
                    <option value="AUTO">AUTO</option>
                    <option value="MANUAL">MANUAL</option>
                  </select>
                </div>
              </FormField>

              <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
                <button
                  type="submit"
                  className="rounded-xl bg-agri-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-agri-700"
                >
                  {editingId ? 'Save Field Changes' : 'Add Field Zone'}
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

      {visibleFields.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No fields configured for this farm"
          description="Add a field zone to assign a crop, moisture thresholds, and an ESP32 irrigation node."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-xl bg-agri-800 px-4 py-2 text-xs font-semibold text-white hover:bg-agri-700"
            >
              Add Field Zone
            </button>
          }
        />
      ) : (
        <Card>
          <CardHeader
            title={`Configured Irrigation Zones (${visibleFields.length})`}
            subtitle="Each zone maintains independent thresholds, crop stage, and hardware bindings."
          />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead className="border-b border-surface-border bg-surface-muted/70 text-[11px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Zone / Field</th>
                  <th className="px-4 py-3">Farm</th>
                  <th className="px-4 py-3">Crop &amp; Stage</th>
                  <th className="px-4 py-3">Soil &amp; Thresholds</th>
                  <th className="px-4 py-3">Device &amp; Mode</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {visibleFields.map((fld) => {
                  const farmName = farms.find((f) => f.id === fld.farmId)?.name || 'Unassigned';
                  return (
                    <tr key={fld.id} className="hover:bg-surface-muted/40">
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-agri-800">{fld.zoneLabel}</p>
                        <p className="font-semibold text-slate-900">{fld.fieldName}</p>
                        <p className="text-[11px] text-slate-500">{fld.areaAcres} acres</p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{farmName}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-900">{fld.crop}</p>
                        <p className="text-[11px] text-slate-500">{fld.growthStage}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">{fld.soilType}</p>
                        <p className="text-[11px] text-slate-600">
                          Min {fld.minThreshold}% · Target {fld.targetRange[0]}–{fld.targetRange[1]}%
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge variant={fld.mode === 'AUTO' ? 'success' : 'info'}>
                            {fld.mode}
                          </Badge>
                          <Badge variant="neutral">P{fld.priority}</Badge>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500">{fld.deviceId}</p>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEdit(fld)}
                            aria-label={`Edit ${fld.fieldName}`}
                            className="rounded-lg border border-surface-border p-1.5 text-slate-600 hover:bg-surface-muted"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(fld)}
                            aria-label={`Delete ${fld.fieldName}`}
                            className="rounded-lg border border-surface-border p-1.5 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Field Zone"
        description={`Remove "${deleteTarget?.zoneLabel} — ${deleteTarget?.fieldName}"?`}
        confirmLabel="Delete Field"
        confirmColor="error"
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
