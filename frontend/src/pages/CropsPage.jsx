import { Edit3, Plus, Sprout } from 'lucide-react';
import { useState } from 'react';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';
import { GROWTH_STAGES } from '../data/demoPhase2Data';

export function CropsPage() {
  const { crops, setCrops } = useApp();
  const [editingCrop, setEditingCrop] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [banner, setBanner] = useState(null);
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    name: '',
    category: 'Cereal',
    growthStage: GROWTH_STAGES[1],
    minThreshold: 45,
    targetMin: 50,
    targetMax: 68,
    maxThreshold: 78,
    preferredSoil: 'Loamy',
    waterNeedMmPerDay: '4.5–6.0 mm/day',
    notes: '',
  });

  const openEdit = (crop) => {
    setShowAdd(false);
    setEditingCrop(crop);
    setErrors({});
    setForm({ ...crop });
  };

  const openCreate = () => {
    setEditingCrop(null);
    setErrors({});
    setForm({
      name: '',
      category: 'Horticulture',
      growthStage: GROWTH_STAGES[1],
      minThreshold: 45,
      targetMin: 50,
      targetMax: 65,
      maxThreshold: 75,
      preferredSoil: 'Loamy',
      waterNeedMmPerDay: '4.5–5.5 mm/day',
      notes: '',
    });
    setShowAdd(true);
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Crop name is required.';
    const min = Number(form.minThreshold);
    const tMin = Number(form.targetMin);
    const tMax = Number(form.targetMax);
    const max = Number(form.maxThreshold);
    if (!(min >= 5 && min < tMin && tMin < tMax && tMax < max && max <= 98)) {
      next.minThreshold =
        'Must satisfy 5 <= Min < Target Min < Target Max < Max <= 98%.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...form,
      id: editingCrop ? editingCrop.id : `crop-${Date.now()}`,
      name: form.name.trim(),
      minThreshold: Number(form.minThreshold),
      targetMin: Number(form.targetMin),
      targetMax: Number(form.targetMax),
      maxThreshold: Number(form.maxThreshold),
    };

    if (editingCrop) {
      setCrops((prev) => prev.map((c) => (c.id === editingCrop.id ? payload : c)));
      setBanner({
        tone: 'success',
        title: 'Crop Thresholds Updated',
        message: `Updated configurable moisture bounds for ${payload.name}.`,
      });
      setEditingCrop(null);
    } else {
      setCrops((prev) => [...prev, payload]);
      setBanner({
        tone: 'success',
        title: 'Custom Crop Profile Added',
        message: `${payload.name} added to crop library.`,
      });
      setShowAdd(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Crop Intelligence & Moisture Profiles"
        subtitle="Configure crop- and growth-stage-specific soil moisture ranges across Rice, Sugarcane, Tomato, Groundnut, Maize, Cotton, and Banana."
        badge={<Badge variant="demo">CONFIGURABLE REFERENCE VALUES</Badge>}
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-agri-800 px-4 py-2 text-xs font-semibold text-white hover:bg-agri-700"
          >
            <Plus className="h-4 w-4" />
            Add Crop Profile
          </button>
        }
      />

      <AlertBanner
        tone="warning"
        title="Agronomic Calibration Notice"
        message="Single-threshold irrigation does not suit every crop or soil texture. Recommended values below are reference baselines and should be calibrated for your local soil type, crop variety, and growing conditions."
      />

      {banner && (
        <AlertBanner
          tone={banner.tone}
          title={banner.title}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      {(editingCrop || showAdd) && (
        <Card>
          <CardHeader
            title={editingCrop ? `Customize ${editingCrop.name}` : 'Add Custom Crop Profile'}
            subtitle="Set minimum trigger, optimal target window, and upper saturation cutoff."
          />
          <CardContent>
            <form onSubmit={handleSave} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FormField label="Crop Name" htmlFor="crop-name" required error={errors.name}>
                <input
                  id="crop-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Growth Stage" htmlFor="crop-stage">
                <select
                  id="crop-stage"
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

              <FormField label="Preferred Soil" htmlFor="crop-soil">
                <input
                  id="crop-soil"
                  value={form.preferredSoil}
                  onChange={(e) => setForm({ ...form, preferredSoil: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Water Requirement" htmlFor="crop-water">
                <input
                  id="crop-water"
                  value={form.waterNeedMmPerDay}
                  onChange={(e) => setForm({ ...form, waterNeedMmPerDay: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField
                label="Min Threshold (%)"
                htmlFor="crop-min"
                required
                error={errors.minThreshold}
              >
                <input
                  id="crop-min"
                  type="number"
                  value={form.minThreshold}
                  onChange={(e) => setForm({ ...form, minThreshold: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Target Min (%)" htmlFor="crop-tmin" required>
                <input
                  id="crop-tmin"
                  type="number"
                  value={form.targetMin}
                  onChange={(e) => setForm({ ...form, targetMin: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Target Max (%)" htmlFor="crop-tmax" required>
                <input
                  id="crop-tmax"
                  type="number"
                  value={form.targetMax}
                  onChange={(e) => setForm({ ...form, targetMax: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Max Cutoff (%)" htmlFor="crop-max" required>
                <input
                  id="crop-max"
                  type="number"
                  value={form.maxThreshold}
                  onChange={(e) => setForm({ ...form, maxThreshold: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Agronomic Notes" htmlFor="crop-notes" className="sm:col-span-2 lg:col-span-4">
                <input
                  id="crop-notes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>

              <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
                <button
                  type="submit"
                  className="rounded-xl bg-agri-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-agri-700"
                >
                  Save Crop Configuration
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCrop(null);
                    setShowAdd(false);
                  }}
                  className="rounded-xl border border-surface-border bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-surface-muted"
                >
                  Cancel
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {crops.map((crop) => (
          <Card key={crop.id} interactive className="flex flex-col justify-between p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-agri-50 text-agri-800">
                    <Sprout className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-slate-900">{crop.name}</h3>
                    <p className="text-[11px] text-slate-500">
                      {crop.category} · {crop.growthStage}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openEdit(crop)}
                  aria-label={`Customize ${crop.name}`}
                  className="inline-flex items-center gap-1 rounded-lg border border-surface-border px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-surface-muted"
                >
                  <Edit3 className="h-3 w-3" />
                  Edit
                </button>
              </div>

              {/* Visual threshold band */}
              <div className="mt-4">
                <div className="flex justify-between text-[11px] font-medium text-slate-600">
                  <span>Min: {crop.minThreshold}%</span>
                  <span className="font-semibold text-agri-800">
                    Target: {crop.targetMin}–{crop.targetMax}%
                  </span>
                  <span>Max: {crop.maxThreshold}%</span>
                </div>
                <div className="relative mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="absolute inset-y-0 rounded-full bg-agri-500"
                    style={{
                      left: `${crop.targetMin}%`,
                      width: `${Math.max(crop.targetMax - crop.targetMin, 6)}%`,
                    }}
                  />
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600">{crop.notes}</p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-surface-border pt-3 text-[11px] text-slate-500">
              <span>Soil: {crop.preferredSoil}</span>
              <Badge variant="info">{crop.waterNeedMmPerDay}</Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
