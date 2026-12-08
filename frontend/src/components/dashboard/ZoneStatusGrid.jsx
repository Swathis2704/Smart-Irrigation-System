import { LinearProgress } from '@mui/material';
import { Cpu, Droplets, Wifi, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import { Card, CardContent, CardHeader } from '../ui/Card';

const PUMP_BADGE_MAP = {
  ON: { variant: 'success', label: 'Pump ON' },
  OFF: { variant: 'neutral', label: 'Pump OFF' },
  POSTPONED: { variant: 'warning', label: 'Postponed' },
};

export function ZoneStatusGrid({ zones, title }) {
  return (
    <Card>
      <CardHeader
        title={title}
        subtitle="Crop- and soil-specific thresholds per zone (simulated demo telemetry)"
        action={
          <div className="flex items-center gap-2">
            <Badge variant="demo">DEMO DATA</Badge>
            <Link
              to="/irrigation"
              className="text-xs font-semibold text-agri-700 hover:text-agri-900 hover:underline"
            >
              Manage Controls →
            </Link>
          </div>
        }
      />
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {zones.map((zone) => {
            const pumpMeta = PUMP_BADGE_MAP[zone.pumpStatus] || PUMP_BADGE_MAP.OFF;
            const isBelowMin = zone.moisturePct < zone.minThreshold;

            return (
              <div
                key={zone.id}
                className="flex flex-col justify-between rounded-xl border border-surface-border bg-surface-muted/50 p-4 transition hover:border-agri-300 hover:bg-white"
              >
                <div>
                  {/* Header row */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-agri-700">
                          {zone.zoneLabel}
                        </span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-medium text-slate-500">{zone.soilType}</span>
                      </div>
                      <h4 className="mt-0.5 text-sm font-bold text-slate-900">{zone.fieldName}</h4>
                      <p className="text-xs text-slate-600">
                        {zone.crop} · {zone.growthStage}
                      </p>
                    </div>
                    <Badge variant={pumpMeta.variant}>{pumpMeta.label}</Badge>
                  </div>

                  {/* Soil Moisture Meter */}
                  <div className="mt-4">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-medium text-slate-600">Soil Moisture</span>
                      <span
                        className={`font-bold ${
                          isBelowMin ? 'text-amber-700' : 'text-agri-800'
                        }`}
                      >
                        {zone.moisturePct}%{' '}
                        <span className="font-normal text-slate-500">
                          (Target {zone.targetRange[0]}–{zone.targetRange[1]}%)
                        </span>
                      </span>
                    </div>
                    <LinearProgress
                      variant="determinate"
                      value={zone.moisturePct}
                      color={isBelowMin ? 'warning' : 'primary'}
                      sx={{ mt: 1, height: 8, borderRadius: 99 }}
                    />
                  </div>

                  {/* Decision Explanation */}
                  <p className="mt-3 rounded-lg bg-white px-3 py-2 text-xs leading-relaxed text-slate-700 ring-1 ring-surface-border">
                    {zone.decisionReason}
                  </p>
                </div>

                {/* Footer telemetry */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-surface-border pt-3 text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                    <Droplets className="h-3.5 w-3.5 text-agri-600" />
                    {zone.flowRateLpm > 0
                      ? `${zone.flowRateLpm} L/min`
                      : `${zone.waterUsedTodayL} L today`}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      zone.deviceOnline ? 'text-agri-700' : 'text-amber-700'
                    }`}
                  >
                    <Cpu className="h-3.5 w-3.5" />
                    {zone.deviceId}
                    {zone.deviceOnline ? (
                      <Wifi className="h-3 w-3" />
                    ) : (
                      <WifiOff className="h-3 w-3" />
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
