import { Edit3, MapPin, Plus, Search, Tractor, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { LoadingSkeleton } from '../components/ui/LoadingSkeleton';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';
import { IRRIGATION_METHODS, SOIL_TYPES } from '../data/demoPhase2Data';

const EMPTY_FORM = {
  name: '',
  location: '',
  areaAcres: '',
  soilType: 'Clay Loam',
  irrigationMethod: 'Drip Irrigation',
  waterSource: '',
  gpsLat: '',
  gpsLng: '',
};

export function FarmsPage() {
  const { farms, setFarms, fields, selectedFarmId, setSelectedFarmId } = useApp();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredFarms = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return farms;
    return farms.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.location.toLowerCase().includes(q) ||
        f.soilType.toLowerCase().includes(q)
    );
  }, [farms, search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setShowForm(true);
  };

  const openEdit = (farm) => {
    setEditingId(farm.id);
    setForm({
      name: farm.name,
      location: farm.location,
      areaAcres: String(farm.areaAcres),
      soilType: farm.soilType,
      irrigationMethod: farm.irrigationMethod,
      waterSource: farm.waterSource,
      gpsLat: farm.gpsLat,
      gpsLng: farm.gpsLng,
    });
    setErrors({});
    setShowForm(true);
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 3) next.name = 'Farm name must be at least 3 characters.';
    if (form.location.trim().length < 3) next.location = 'Location is required.';
    const area = Number(form.areaAcres);
    if (!form.areaAcres || Number.isNaN(area) || area <= 0) {
      next.areaAcres = 'Enter a valid area greater than 0 acres.';
    }
    if (form.waterSource.trim().length < 3) next.waterSource = 'Specify water source.';
    const lat = Number(form.gpsLat);
    if (form.gpsLat === '' || Number.isNaN(lat) || lat < -90 || lat > 90) {
      next.gpsLat = 'Latitude must be between -90 and 90.';
    }
    const lng = Number(form.gpsLng);
    if (form.gpsLng === '' || Number.isNaN(lng) || lng < -180 || lng > 180) {
      next.gpsLng = 'Longitude must be between -180 and 180.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      id: editingId || `farm-${Date.now()}`,
      name: form.name.trim(),
      location: form.location.trim(),
      areaAcres: Number(form.areaAcres),
      soilType: form.soilType,
      irrigationMethod: form.irrigationMethod,
      waterSource: form.waterSource.trim(),
      gpsLat: form.gpsLat.trim(),
      gpsLng: form.gpsLng.trim(),
    };

    if (editingId) {
      setFarms((prev) => prev.map((f) => (f.id === editingId ? payload : f)));
      setBanner({
        tone: 'success',
        title: 'Farm Updated (Demo Workspace)',
        message: `"${payload.name}" updated locally. PostgreSQL persistence connects in Phase 3.`,
      });
    } else {
      setFarms((prev) => [...prev, payload]);
      setSelectedFarmId(payload.id);
      setBanner({
        tone: 'success',
        title: 'Farm Registered (Demo Workspace)',
        message: `"${payload.name}" added to your local farm list.`,
      });
    }

    setShowForm(false);
    setEditingId(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const remaining = farms.filter((f) => f.id !== deleteTarget.id);
    setFarms(remaining);
    if (selectedFarmId === deleteTarget.id && remaining[0]) {
      setSelectedFarmId(remaining[0].id);
    }
    setBanner({
      tone: 'warning',
      title: 'Farm Removed',
      message: `"${deleteTarget.name}" removed from local workspace state.`,
    });
    setDeleteTarget(null);
  };

  const triggerLoadingPreview = () => {
    setLoadingPreview(true);
    setTimeout(() => setLoadingPreview(false), 600);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Farms"
        subtitle="Register and manage farm locations, soil profiles, water sources, and GPS coordinates."
        badge={<Badge variant="demo">DEMO DATA</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={triggerLoadingPreview}
              className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-surface-muted"
            >
              Refresh View
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-agri-800 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-agri-700"
            >
              <Plus className="h-4 w-4" />
              Add Farm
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
            title={editingId ? 'Edit Farm Details' : 'Register New Farm'}
            subtitle="All fields are validated before updating workspace state."
          />
          <CardContent>
            <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FormField label="Farm Name" htmlFor="farm-name" required error={errors.name}>
                <input
                  id="farm-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Cauvery Delta Green Farm"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Location" htmlFor="farm-location" required error={errors.location}>
                <input
                  id="farm-location"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="District, State"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Total Area (Acres)" htmlFor="farm-area" required error={errors.areaAcres}>
                <input
                  id="farm-area"
                  type="number"
                  step="0.1"
                  value={form.areaAcres}
                  onChange={(e) => setForm({ ...form, areaAcres: e.target.value })}
                  placeholder="10.5"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="Primary Soil Type" htmlFor="farm-soil">
                <select
                  id="farm-soil"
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

              <FormField label="Irrigation Method" htmlFor="farm-method">
                <select
                  id="farm-method"
                  value={form.irrigationMethod}
                  onChange={(e) => setForm({ ...form, irrigationMethod: e.target.value })}
                  className={INPUT_CLASSES}
                >
                  {IRRIGATION_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </FormField>

              <FormField label="Water Source" htmlFor="farm-source" required error={errors.waterSource}>
                <input
                  id="farm-source"
                  value={form.waterSource}
                  onChange={(e) => setForm({ ...form, waterSource: e.target.value })}
                  placeholder="Borewell + 15,000 L Tank"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="GPS Latitude" htmlFor="farm-lat" required error={errors.gpsLat}>
                <input
                  id="farm-lat"
                  value={form.gpsLat}
                  onChange={(e) => setForm({ ...form, gpsLat: e.target.value })}
                  placeholder="10.7870"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <FormField label="GPS Longitude" htmlFor="farm-lng" required error={errors.gpsLng}>
                <input
                  id="farm-lng"
                  value={form.gpsLng}
                  onChange={(e) => setForm({ ...form, gpsLng: e.target.value })}
                  placeholder="79.1378"
                  className={INPUT_CLASSES}
                />
              </FormField>

              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="rounded-xl bg-agri-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-agri-700"
                >
                  {editingId ? 'Save Changes' : 'Create Farm'}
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

      {/* Search bar */}
      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search farms by name, location, or soil..."
          aria-label="Search farms"
          className={`${INPUT_CLASSES} pl-9`}
        />
      </div>

      {loadingPreview ? (
        <LoadingSkeleton rows={2} />
      ) : filteredFarms.length === 0 ? (
        <EmptyState
          icon={Tractor}
          title="No farms match your search"
          description="Try clearing your search filter or register a new agricultural farm."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-xl bg-agri-800 px-4 py-2 text-xs font-semibold text-white hover:bg-agri-700"
            >
              Add Farm
            </button>
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filteredFarms.map((farm) => {
            const linkedFields = fields.filter((fld) => fld.farmId === farm.id).length;
            const isSelected = farm.id === selectedFarmId;

            return (
              <Card key={farm.id} interactive className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {farm.name}
                      </h3>
                      {isSelected && <Badge variant="success">Active</Badge>}
                    </div>
                    <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 text-agri-700" />
                      {farm.location}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEdit(farm)}
                      className="rounded-lg border border-surface-border p-1.5 text-slate-600 hover:bg-surface-muted hover:text-slate-900"
                      aria-label={`Edit ${farm.name}`}
                    >
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(farm)}
                      className="rounded-lg border border-surface-border p-1.5 text-red-600 hover:bg-red-50"
                      aria-label={`Delete ${farm.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-surface-muted/70 p-3.5 text-xs">
                  <div>
                    <dt className="text-slate-500">Area &amp; Fields</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {farm.areaAcres} acres · {linkedFields} zone(s)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Soil Type</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{farm.soilType}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Irrigation Method</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{farm.irrigationMethod}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">GPS Coordinates</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">
                      {farm.gpsLat}, {farm.gpsLng}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-slate-500">Water Source</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{farm.waterSource}</dd>
                  </div>
                </dl>

                {!isSelected && (
                  <button
                    type="button"
                    onClick={() => setSelectedFarmId(farm.id)}
                    className="mt-3 text-xs font-semibold text-agri-700 hover:underline"
                  >
                    Set as Active Dashboard Farm →
                  </button>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Farm"
        description={`Remove "${deleteTarget?.name}" from your workspace? Associated fields will remain unlinked until reassigned.`}
        confirmLabel="Delete Farm"
        confirmColor="error"
        onConfirm={confirmDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
