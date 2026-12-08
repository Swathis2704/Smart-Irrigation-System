import {
  Activity,
  BatteryCharging,
  CloudRain,
  Cpu,
  Droplets,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Thermometer,
  Waves,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { DataSourceBanner } from '../components/ui/DataSourceBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';

export function MonitoringPage() {
  const { fields, devices, tankLevelPct } = useApp();
  const [selectedFieldId, setSelectedFieldId] = useState(fields[0]?.id || '');
  const [simRunning, setSimRunning] = useState(false);
  const [rainDetected, setRainDetected] = useState(false);
  const [tempC, setTempC] = useState(31.2);
  const [humidityPct, setHumidityPct] = useState(66);
  const [simMoisture, setSimMoisture] = useState(null);

  const activeField = fields.find((f) => f.id === selectedFieldId) || fields[0];
  const activeDevice = devices.find((d) => d.deviceId === activeField?.deviceId) || devices[0];

  const currentMoisture = simMoisture ?? activeField?.moisturePct ?? 50;

  const [history, setHistory] = useState([
    { time: '14:15', moisture: 48, temp: 30.8 },
    { time: '14:20', moisture: 47, temp: 31.0 },
    { time: '14:25', moisture: 45, temp: 31.1 },
    { time: '14:30', moisture: 44, temp: 31.2 },
    { time: '14:35', moisture: 42, temp: 31.3 },
    { time: '14:40', moisture: currentMoisture, temp: 31.2 },
  ]);

  useEffect(() => {
    setSimMoisture(activeField?.moisturePct ?? 50);
  }, [selectedFieldId, activeField?.moisturePct]);

  useEffect(() => {
    if (!simRunning) return undefined;
    const timer = setInterval(() => {
      setSimMoisture((prev) => {
        const base = prev ?? activeField?.moisturePct ?? 50;
        const delta = activeField?.pumpStatus === 'ON' || rainDetected ? 2 : -1;
        const next = Math.max(15, Math.min(92, base + delta));
        const label = new Date().toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        setHistory((h) => [...h.slice(-9), { time: label, moisture: next, temp: tempC }]);
        return next;
      });
      setTempC((t) => Number((t + (rainDetected ? -0.2 : 0.1)).toFixed(1)));
    }, 2500);

    return () => clearInterval(timer);
  }, [simRunning, activeField?.pumpStatus, activeField?.moisturePct, rainDetected, tempC]);

  const soilCondition =
    currentMoisture < (activeField?.minThreshold ?? 45)
      ? { label: 'Dry — Irrigation Needed', variant: 'warning' }
      : currentMoisture > (activeField?.maxThreshold ?? 80)
        ? { label: 'Saturated — Stop Risk', variant: 'danger' }
        : { label: 'Optimal Range', variant: 'success' };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Live Sensor Monitoring"
        subtitle="Simulated field sensor telemetry for soil, environment, water tank/flow, and ESP32 node health."
        badge={<Badge variant="demo">DEMO DATA — SIMULATED</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select field to monitor"
              value={activeField?.id || ''}
              onChange={(e) => setSelectedFieldId(e.target.value)}
              className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-800"
            >
              {fields.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.zoneLabel} — {f.fieldName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setSimRunning((s) => !s)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition ${
                simRunning ? 'bg-amber-600 hover:bg-amber-700' : 'bg-agri-800 hover:bg-agri-700'
              }`}
            >
              {simRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              {simRunning ? 'Pause Sim Tick' : 'Run Demo Tick'}
            </button>
          </div>
        }
      />

      <DataSourceBanner
        mode="DEMO"
        title="Simulated Sensor Telemetry Stream (Hardware Not Connected)"
        description="These readings are client-side simulation values labeled DEMO DATA. Real ESP32 MQTT streams replace this view in Phase 5."
      />

      {/* Scenario test buttons */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">Demo Scenario Triggers:</span>
        <button
          type="button"
          onClick={() => setSimMoisture(Math.max(20, (activeField?.minThreshold ?? 45) - 10))}
          className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
        >
          Simulate Dry Soil
        </button>
        <button
          type="button"
          onClick={() => {
            setRainDetected((r) => !r);
            setHumidityPct(() => (rainDetected ? 64 : 88));
          }}
          className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-900 hover:bg-sky-100"
        >
          {rainDetected ? 'Clear Simulated Rain' : 'Simulate Rain Detected'}
        </button>
        <button
          type="button"
          onClick={() => {
            setSimRunning(false);
            setRainDetected(false);
            setTempC(31.2);
            setHumidityPct(66);
            setSimMoisture(activeField?.moisturePct ?? 50);
          }}
          className="inline-flex items-center gap-1 rounded-lg border border-surface-border bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-surface-muted"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* 4 Monitoring Domains */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {/* Soil Monitoring */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-agri-800">
              <Gauge className="h-4 w-4" />
              Soil Monitoring
            </span>
            <Badge variant="demo">DEMO</Badge>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900">{currentMoisture}%</p>
          <div className="mt-2">
            <Badge variant={soilCondition.variant}>{soilCondition.label}</Badge>
          </div>
          <dl className="mt-4 space-y-1.5 border-t border-surface-border pt-3 text-xs text-slate-600">
            <div className="flex justify-between">
              <dt>Threshold Min / Target</dt>
              <dd className="font-semibold text-slate-900">
                {activeField?.minThreshold}% / {activeField?.targetRange[0]}–{activeField?.targetRange[1]}%
              </dd>
            </div>
            <div className="flex justify-between">
              <dt>Calibration Status</dt>
              <dd className="font-semibold text-agri-700">
                Calibrated (Dry {activeDevice?.dryRefAdc} / Wet {activeDevice?.wetRefAdc})
              </dd>
            </div>
          </dl>
        </Card>

        {/* Environmental Monitoring */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-agri-800">
              <Thermometer className="h-4 w-4" />
              Environment (DHT22)
            </span>
            <Badge variant="demo">DEMO</Badge>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900">{tempC}°C</p>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={rainDetected ? 'info' : 'neutral'}>
              <CloudRain className="h-3 w-3" />
              {rainDetected ? 'Rain Detected' : 'No Rain'}
            </Badge>
          </div>
          <dl className="mt-4 space-y-1.5 border-t border-surface-border pt-3 text-xs text-slate-600">
            <div className="flex justify-between">
              <dt>Relative Humidity</dt>
              <dd className="font-semibold text-slate-900">{humidityPct}%</dd>
            </div>
            <div className="flex justify-between">
              <dt>Weather Condition</dt>
              <dd className="font-semibold text-slate-900">
                {rainDetected ? 'Light Rain' : 'Partly Cloudy'}
              </dd>
            </div>
          </dl>
        </Card>

        {/* Water Monitoring */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-agri-800">
              <Waves className="h-4 w-4" />
              Water &amp; Pump
            </span>
            <Badge variant="demo">DEMO</Badge>
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900">{tankLevelPct}%</p>
          <div className="mt-2">
            <Badge variant={activeField?.pumpStatus === 'ON' ? 'success' : 'neutral'}>
              <Droplets className="h-3 w-3" />
              Pump {activeField?.pumpStatus}
            </Badge>
          </div>
          <dl className="mt-4 space-y-1.5 border-t border-surface-border pt-3 text-xs text-slate-600">
            <div className="flex justify-between">
              <dt>Flow Rate</dt>
              <dd className="font-semibold text-slate-900">{activeField?.flowRateLpm} L/min</dd>
            </div>
            <div className="flex justify-between">
              <dt>Used Today</dt>
              <dd className="font-semibold text-slate-900">
                {activeField?.waterUsedTodayL?.toLocaleString()} L
              </dd>
            </div>
          </dl>
        </Card>

        {/* Device Monitoring */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-agri-800">
              <Cpu className="h-4 w-4" />
              ESP32 Node
            </span>
            <Badge variant={activeDevice?.online ? 'success' : 'warning'}>
              {activeDevice?.online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {activeDevice?.online ? 'Online (Demo)' : 'Offline Mode'}
            </Badge>
          </div>
          <p className="mt-3 font-display text-lg font-bold text-slate-900">
            {activeDevice?.deviceId}
          </p>
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-600">
            <BatteryCharging className="h-3.5 w-3.5 text-agri-700" />
            {activeDevice?.batteryPct}% ({activeDevice?.powerSource})
          </p>
          <dl className="mt-4 space-y-1.5 border-t border-surface-border pt-3 text-xs text-slate-600">
            <div className="flex justify-between">
              <dt>Last Communication</dt>
              <dd className="font-semibold text-slate-900">{activeField?.lastSync}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Sensor Connectivity</dt>
              <dd className="font-semibold text-agri-700">
                Soil / DHT22 / Rain / Tank OK
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Interactive Moisture History Chart */}
      <Card>
        <CardHeader
          title={`Simulated Moisture Stream — ${activeField?.zoneLabel} (${activeField?.crop})`}
          subtitle="Click 'Run Demo Tick' or scenario triggers above to observe live chart updates."
          action={
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-agri-800">
              <Activity className="h-4 w-4" />
              DEMO STREAM
            </span>
          }
        />
        <CardContent>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={history} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                <XAxis dataKey="time" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis domain={[10, 100]} unit="%" tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <ReferenceLine
                  y={activeField?.minThreshold ?? 45}
                  stroke="#D97706"
                  strokeDasharray="4 4"
                  label={{
                    value: `Min (${activeField?.minThreshold ?? 45}%)`,
                    position: 'insideTopRight',
                    fill: '#B45309',
                    fontSize: 11,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="moisture"
                  name="Simulated Moisture %"
                  stroke="#1B4D38"
                  fill="#D8F3DC"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
