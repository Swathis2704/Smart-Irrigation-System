import { AlertOctagon, CheckCircle2, Droplets, Power, ShieldAlert, Sliders } from 'lucide-react';
import { useState } from 'react';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';

export function IrrigationPage() {
  const { fields, setFields, tankLevelPct, safetySettings } = useApp();
  const [confirmAction, setConfirmAction] = useState(null);
  const [banner, setBanner] = useState(null);
  const [controlLogs, setControlLogs] = useState([
    {
      id: 'ctrl-1',
      time: '13:45 IST',
      zone: 'Zone B — South Drip Plot',
      mode: 'AUTO',
      action: 'Pump Started',
      reason: 'Soil moisture (39%) below threshold (45%).',
    },
    {
      id: 'ctrl-2',
      time: '09:15 IST',
      zone: 'Zone A — East Paddy Block',
      mode: 'AUTO',
      action: 'Pump Stopped',
      reason: 'Target moisture reached (68%).',
    },
  ]);

  const activePumps = fields.filter((f) => f.pumpStatus === 'ON');

  const appendLog = (zone, mode, action, reason) => {
    const time = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setControlLogs((prev) => [
      { id: `ctrl-${Date.now()}`, time: `${time} IST`, zone, mode, action, reason },
      ...prev,
    ]);
  };

  const toggleMode = (field) => {
    const nextMode = field.mode === 'AUTO' ? 'MANUAL' : 'AUTO';
    setFields((prev) =>
      prev.map((f) => (f.id === field.id ? { ...f, mode: nextMode } : f))
    );
    appendLog(
      `${field.zoneLabel} — ${field.fieldName}`,
      nextMode,
      `Switched to ${nextMode}`,
      `Operator updated zone mode to ${nextMode} (Demo State).`
    );
    setBanner({
      tone: 'info',
      title: `${field.zoneLabel} switched to ${nextMode} mode`,
      message:
        nextMode === 'AUTO'
          ? 'Rule-based thresholds and weather checks govern this zone.'
          : 'Manual confirmation is required before starting the pump.',
    });
  };

  const executeManualStart = (field) => {
    if (tankLevelPct < safetySettings.lowTankCutoffPct) {
      setBanner({
        tone: 'error',
        title: 'Safety Lock: Low Water Tank Level',
        message: `Irrigation blocked because tank level (${tankLevelPct}%) is below safety cutoff (${safetySettings.lowTankCutoffPct}%).`,
      });
      return;
    }

    if (activePumps.length >= 2) {
      setBanner({
        tone: 'warning',
        title: 'Multi-Zone Capacity Guard',
        message:
          'Maximum concurrent pump capacity (2 zones) reached. Stop an active zone before starting another.',
      });
      return;
    }

    setFields((prev) =>
      prev.map((f) =>
        f.id === field.id
          ? {
              ...f,
              mode: 'MANUAL',
              pumpStatus: 'ON',
              flowRateLpm: 25.0,
              decisionReason: 'Manual start confirmed by farmer (Demo Mode).',
            }
          : f
      )
    );
    appendLog(
      `${field.zoneLabel} — ${field.fieldName}`,
      'MANUAL',
      'Manual Pump ON',
      'Confirmed by farmer via manual control dialog.'
    );
    setBanner({
      tone: 'success',
      title: `Pump Started — ${field.zoneLabel}`,
      message: 'In Phase 5, MQTT command acknowledgement from ESP32 confirms physical relay state.',
    });
  };

  const stopPump = (field) => {
    setFields((prev) =>
      prev.map((f) =>
        f.id === field.id
          ? {
              ...f,
              pumpStatus: 'OFF',
              flowRateLpm: 0,
              decisionReason: 'Pump stopped manually by operator.',
            }
          : f
      )
    );
    appendLog(
      `${field.zoneLabel} — ${field.fieldName}`,
      field.mode,
      'Pump OFF',
      'Stopped by operator.'
    );
    setBanner({
      tone: 'info',
      title: `Pump Stopped — ${field.zoneLabel}`,
      message: `${field.fieldName} pump placed in standby.`,
    });
  };

  const emergencyStopAll = () => {
    setFields((prev) =>
      prev.map((f) => ({
        ...f,
        pumpStatus: 'OFF',
        flowRateLpm: 0,
        decisionReason: 'Emergency shutdown triggered by operator.',
      }))
    );
    appendLog(
      'All Zones',
      'SAFETY',
      'EMERGENCY STOP',
      'All active pumps halted via emergency shutdown control.'
    );
    setBanner({
      tone: 'error',
      title: 'Emergency Stop Executed',
      message:
        'All pumps set to OFF in workspace state. Physical ESP32 controllers also enforce local emergency shutdown independently of cloud connectivity.',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Irrigation Control & Decision Engine"
        subtitle="Switch between Automatic rule-based irrigation and confirmation-gated Manual control with multi-zone safety locks."
        badge={<Badge variant="demo">DEMO CONTROL PANEL</Badge>}
        actions={
          <button
            type="button"
            onClick={() => setConfirmAction({ type: 'EMERGENCY' })}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-red-700"
          >
            <AlertOctagon className="h-4 w-4" />
            Emergency Stop All
          </button>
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

      {/* Safety Summary Strip */}
      <div className="grid gap-3 rounded-card border border-agri-200 bg-agri-50/70 p-4 text-xs sm:grid-cols-3">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-4 w-4 text-agri-800" />
          <span>
            <strong>Max Pump Runtime:</strong> {safetySettings.defaultMaxRuntimeMins} mins (Local
            ESP32 enforced)
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <Droplets className="h-4 w-4 text-agri-800" />
          <span>
            <strong>Low Tank Cutoff:</strong> {safetySettings.lowTankCutoffPct}% (Current:{' '}
            {tankLevelPct}%)
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <CheckCircle2 className="h-4 w-4 text-agri-800" />
          <span>
            <strong>Concurrent Zones:</strong> {activePumps.length} / 2 max capacity
          </span>
        </div>
      </div>

      {/* Zone Controls Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map((field) => {
          const isRunning = field.pumpStatus === 'ON';
          return (
            <Card key={field.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-agri-800">
                      {field.zoneLabel}
                    </span>
                    <Badge variant="neutral">Priority {field.priority}</Badge>
                  </div>
                  <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                    {field.fieldName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {field.crop} · Moisture {field.moisturePct}% (Min {field.minThreshold}%)
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Badge variant={isRunning ? 'success' : 'neutral'}>
                    Pump {field.pumpStatus}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => toggleMode(field)}
                    className="inline-flex items-center gap-1 rounded-lg border border-surface-border bg-surface-muted px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-200/70"
                  >
                    <Sliders className="h-3 w-3" />
                    Mode: {field.mode}
                  </button>
                </div>
              </div>

              <div className="mt-4 rounded-xl bg-surface-muted/70 p-3 text-xs text-slate-700">
                <span className="font-semibold text-slate-900">Decision Context: </span>
                {field.decisionReason}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-surface-border pt-3">
                <span className="text-[11px] text-slate-500">
                  Limit: {field.maxRuntimeMins}m / {field.maxSessionLitres} L · Node{' '}
                  {field.deviceId}
                </span>
                <div className="flex items-center gap-2">
                  {isRunning ? (
                    <button
                      type="button"
                      onClick={() => stopPump(field)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
                    >
                      <Power className="h-3.5 w-3.5" />
                      Stop Pump
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmAction({ type: 'START', field })}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-agri-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-agri-700"
                    >
                      <Power className="h-3.5 w-3.5" />
                      Start Pump (Manual)
                    </button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Control Action History */}
      <Card>
        <CardHeader
          title="Recent Irrigation Control Log"
          subtitle="Tracks automatic decisions, mode changes, and farmer-confirmed manual actions."
          action={<Badge variant="demo">DEMO LOGS</Badge>}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-xs">
            <thead className="border-b border-surface-border bg-surface-muted/70 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Time</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-5 py-3">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {controlLogs.map((log) => (
                <tr key={log.id}>
                  <td className="px-5 py-3 font-medium text-slate-600">{log.time}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">{log.zone}</td>
                  <td className="px-4 py-3">
                    <Badge variant={log.mode === 'SAFETY' ? 'danger' : 'neutral'}>
                      {log.mode}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-semibold text-agri-800">{log.action}</td>
                  <td className="px-5 py-3 text-slate-600">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.type === 'EMERGENCY'
            ? 'Confirm Emergency Shutdown'
            : `Confirm Manual Pump Start — ${confirmAction?.field?.zoneLabel}`
        }
        description={
          confirmAction?.type === 'EMERGENCY'
            ? 'Immediately stop all running irrigation pumps across every zone?'
            : `Start irrigation manually for ${confirmAction?.field?.fieldName} (${confirmAction?.field?.crop})? Current soil moisture is ${confirmAction?.field?.moisturePct}%.`
        }
        confirmLabel={confirmAction?.type === 'EMERGENCY' ? 'Stop All Pumps' : 'Confirm Start'}
        confirmColor={confirmAction?.type === 'EMERGENCY' ? 'error' : 'primary'}
        onConfirm={() => {
          if (confirmAction?.type === 'EMERGENCY') {
            emergencyStopAll();
          } else if (confirmAction?.field) {
            executeManualStart(confirmAction.field);
          }
          setConfirmAction(null);
        }}
        onClose={() => setConfirmAction(null)}
      />
    </div>
  );
}
