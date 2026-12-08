import { Cpu, Plus, ShieldCheck, Sliders, Wifi, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { FormField, INPUT_CLASSES } from '../components/ui/FormField';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';

export function DevicesPage() {
  const { devices, setDevices, fields, farms } = useApp();
  const [showAdd, setShowAdd] = useState(false);
  const [banner, setBanner] = useState(null);
  const [errors, setErrors] = useState({});

  // Soil calibration interactive calculator state
  const [calDeviceId, setCalDeviceId] = useState(devices[0]?.id || '');
  const activeCalDevice = devices.find((d) => d.id === calDeviceId) || devices[0];
  const [calInputs, setCalInputs] = useState({
    dryRef: activeCalDevice?.dryRefAdc ?? 3150,
    wetRef: activeCalDevice?.wetRefAdc ?? 1320,
    rawAdc: activeCalDevice?.rawAdc ?? 1905,
  });

  const [form, setForm] = useState({
    deviceId: '',
    name: '',
    farmId: farms[0]?.id || '',
    fieldId: fields[0]?.id || '',
    powerSource: 'Solar + 12V LiFePO4',
    dryRefAdc: 3150,
    wetRefAdc: 1320,
  });

  const calibratedPct = (() => {
    const span = Number(calInputs.dryRef) - Number(calInputs.wetRef);
    if (span <= 0) return 0;
    const rawPct = ((Number(calInputs.dryRef) - Number(calInputs.rawAdc)) / span) * 100;
    return Math.max(0, Math.min(100, Math.round(rawPct)));
  })();

  const validateDevice = () => {
    const next = {};
    if (!/^ESP32-[A-Z0-9-]{3,}$/i.test(form.deviceId.trim())) {
      next.deviceId = 'Use format like ESP32-TNJ-04.';
    }
    if (form.name.trim().length < 3) next.name = 'Device friendly name is required.';
    if (Number(form.dryRefAdc) <= Number(form.wetRefAdc)) {
      next.dryRefAdc = 'Dry reference ADC must exceed Wet reference ADC.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (!validateDevice()) return;
    const fld = fields.find((f) => f.id === form.fieldId);
    const nextDev = {
      id: `dev-${Date.now()}`,
      deviceId: form.deviceId.trim().toUpperCase(),
      name: form.name.trim(),
      farmId: form.farmId,
      fieldId: form.fieldId,
      fieldName: fld ? fld.fieldName : 'Unassigned Field',
      online: false,
      offlineSafeActive: true,
      lastCommunication: 'Pending first MQTT handshake',
      lastSyncTimestamp: 'Not yet synced',
      firmwareVersion: 'v1.4.2-offline',
      powerSource: form.powerSource,
      batteryPct: 100,
      dryRefAdc: Number(form.dryRefAdc),
      wetRefAdc: Number(form.wetRefAdc),
      rawAdc: Math.round((Number(form.dryRefAdc) + Number(form.wetRefAdc)) / 2),
      sensorHealth: { soil: 'PENDING', dht22: 'PENDING', rain: 'PENDING', tank: 'PENDING', flow: 'PENDING' },
    };
    setDevices((prev) => [...prev, nextDev]);
    setBanner({
      tone: 'success',
      title: 'ESP32 Device Registered (Demo UI)',
      message: `${nextDev.deviceId} added locally. Provisioning credentials are issued exclusively by the Phase 3 backend.`,
    });
    setShowAdd(false);
    setForm({ ...form, deviceId: '', name: '' });
  };

  const toggleOnlineSim = (id) => {
    setDevices((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              online: !d.online,
              lastSyncTimestamp: !d.online ? 'Re-synced buffered logs just now' : `${d.lastSyncTimestamp} (Offline)`,
            }
          : d
      )
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="ESP32 Device Management & Sensor Calibration"
        subtitle="Register field controllers, inspect sensor connectivity, track offline sync timestamps, and calibrate capacitive soil probes."
        badge={<Badge variant="demo">DEMO DEVICE REGISTRY</Badge>}
        actions={
          <button
            type="button"
            onClick={() => setShowAdd((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-agri-800 px-4 py-2 text-xs font-semibold text-white hover:bg-agri-700"
          >
            <Plus className="h-4 w-4" />
            Register ESP32
          </button>
        }
      />

      <AlertBanner
        tone="info"
        title="Device Security Boundary"
        message="MQTT broker credentials, TLS certificates, and device auth tokens are never stored or exposed in frontend code. Device authentication executes server-side in Phase 3 & Phase 5."
      />

      {banner && (
        <AlertBanner
          tone={banner.tone}
          title={banner.title}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      {showAdd && (
        <Card>
          <CardHeader title="Register New ESP32 Node" />
          <CardContent>
            <form onSubmit={handleRegister} noValidate className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <FormField label="Device ID" htmlFor="dev-id" required error={errors.deviceId}>
                <input
                  id="dev-id"
                  value={form.deviceId}
                  onChange={(e) => setForm({ ...form, deviceId: e.target.value })}
                  placeholder="ESP32-TNJ-04"
                  className={INPUT_CLASSES}
                />
              </FormField>
              <FormField label="Friendly Name" htmlFor="dev-name" required error={errors.name}>
                <input
                  id="dev-name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="North Canal Controller"
                  className={INPUT_CLASSES}
                />
              </FormField>
              <FormField label="Assign Field" htmlFor="dev-field">
                <select
                  id="dev-field"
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
              <FormField label="Dry Soil Reference ADC" htmlFor="dev-dry" error={errors.dryRefAdc}>
                <input
                  id="dev-dry"
                  type="number"
                  value={form.dryRefAdc}
                  onChange={(e) => setForm({ ...form, dryRefAdc: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>
              <FormField label="Wet Soil Reference ADC" htmlFor="dev-wet">
                <input
                  id="dev-wet"
                  type="number"
                  value={form.wetRefAdc}
                  onChange={(e) => setForm({ ...form, wetRefAdc: e.target.value })}
                  className={INPUT_CLASSES}
                />
              </FormField>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  className="rounded-xl bg-agri-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-agri-700"
                >
                  Save Device
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="rounded-xl border border-surface-border bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-surface-muted"
                >
                  Cancel
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Device Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {devices.map((dev) => (
          <Card key={dev.id} className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-agri-50 text-agri-800">
                  <Cpu className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    {dev.deviceId} · {dev.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {dev.fieldName} · Firmware {dev.firmwareVersion}
                  </p>
                </div>
              </div>
              <Badge variant={dev.online ? 'success' : 'warning'}>
                {dev.online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                {dev.online ? 'Online' : 'Offline Mode'}
              </Badge>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {Object.entries(dev.sensorHealth).map(([sensor, status]) => (
                <Badge
                  key={sensor}
                  variant={status === 'OK' ? 'success' : status === 'WARN' ? 'warning' : 'neutral'}
                >
                  {sensor.toUpperCase()}: {status}
                </Badge>
              ))}
            </div>

            <dl className="mt-4 space-y-1.5 rounded-xl bg-surface-muted/70 p-3 text-xs text-slate-600">
              <div className="flex justify-between">
                <dt>Last Sync</dt>
                <dd className="font-semibold text-slate-900">{dev.lastSyncTimestamp}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Power / Battery</dt>
                <dd className="font-semibold text-slate-900">
                  {dev.batteryPct}% ({dev.powerSource})
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Offline Safety Logic</dt>
                <dd className="inline-flex items-center gap-1 font-semibold text-agri-800">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Active Locally
                </dd>
              </div>
            </dl>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => toggleOnlineSim(dev.id)}
                className="text-xs font-semibold text-agri-700 hover:underline"
              >
                {dev.online ? 'Simulate Offline Drop' : 'Simulate Reconnect & Sync'}
              </button>
            </div>
          </Card>
        ))}
      </div>

      {/* Soil Sensor Calibration Calculator */}
      <Card>
        <CardHeader
          title="Capacitive Soil Sensor Calibration Preview"
          subtitle="Distinguishes raw ADC sensor output from calibrated moisture percentage (not lab soil analysis)."
          action={<Sliders className="h-4 w-4 text-agri-700" />}
        />
        <CardContent className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <FormField label="Target Controller" htmlFor="cal-dev">
            <select
              id="cal-dev"
              value={calDeviceId}
              onChange={(e) => {
                const found = devices.find((d) => d.id === e.target.value);
                setCalDeviceId(e.target.value);
                if (found) {
                  setCalInputs({
                    dryRef: found.dryRefAdc,
                    wetRef: found.wetRefAdc,
                    rawAdc: found.rawAdc,
                  });
                }
              }}
              className={INPUT_CLASSES}
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.deviceId}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Dry Reference (ADC)" htmlFor="cal-dry">
            <input
              id="cal-dry"
              type="number"
              value={calInputs.dryRef}
              onChange={(e) => setCalInputs({ ...calInputs, dryRef: e.target.value })}
              className={INPUT_CLASSES}
            />
          </FormField>

          <FormField label="Wet Reference (ADC)" htmlFor="cal-wet">
            <input
              id="cal-wet"
              type="number"
              value={calInputs.wetRef}
              onChange={(e) => setCalInputs({ ...calInputs, wetRef: e.target.value })}
              className={INPUT_CLASSES}
            />
          </FormField>

          <FormField label="Raw Reading (ADC)" htmlFor="cal-raw">
            <input
              id="cal-raw"
              type="number"
              value={calInputs.rawAdc}
              onChange={(e) => setCalInputs({ ...calInputs, rawAdc: e.target.value })}
              className={INPUT_CLASSES}
            />
          </FormField>

          <div className="flex flex-col justify-center rounded-xl border border-agri-200 bg-agri-50 px-4 py-3 text-center">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-agri-800">
              Calibrated Moisture
            </span>
            <span className="mt-1 font-display text-2xl font-bold text-agri-950">
              {calibratedPct}%
            </span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
