import { AlertTriangle, CloudRain, Droplets, Thermometer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import { Card, CardContent, CardHeader } from '../ui/Card';

export function WeatherAlertsPanel({ weather, alerts, weatherTitle, alertsTitle }) {
  return (
    <div className="space-y-6">
      {/* Weather Card */}
      <Card>
        <CardHeader
          title={weatherTitle}
          subtitle={weather.location}
          action={
            <Link to="/weather" className="text-xs font-semibold text-agri-700 hover:underline">
              Forecast →
            </Link>
          }
        />
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-xl bg-agri-900 p-4 text-white">
            <div>
              <p className="text-xs font-medium text-agri-200">{weather.condition}</p>
              <p className="mt-1 font-display text-3xl font-bold">{weather.tempC}°C</p>
            </div>
            <div className="space-y-1 text-right text-xs text-agri-100">
              <p className="inline-flex items-center justify-end gap-1.5">
                <Droplets className="h-3.5 w-3.5" />
                Humidity: {weather.humidityPct}%
              </p>
              <p className="flex items-center justify-end gap-1.5">
                <CloudRain className="h-3.5 w-3.5" />
                Rain Prob: {weather.rainProbabilityPct}% ({weather.expectedRainfallMm} mm)
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs leading-relaxed text-sky-950">
            <span className="font-semibold">Decision Input:</span> {weather.recommendation}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {weather.forecast.map((day) => (
              <div
                key={day.day}
                className="rounded-lg border border-surface-border bg-surface-muted/60 p-2.5 text-center"
              >
                <p className="text-xs font-semibold text-slate-700">{day.day}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                  <Thermometer className="h-3 w-3 text-agri-700" />
                  {day.high}° / {day.low}°
                </p>
                <p className="mt-0.5 text-[11px] text-sky-700">Rain {day.rainPct}%</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Alerts Card */}
      <Card>
        <CardHeader
          title={alertsTitle}
          action={
            <Link to="/alerts" className="text-xs font-semibold text-agri-700 hover:underline">
              All Alerts →
            </Link>
          }
        />
        <CardContent className="space-y-3">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className="flex items-start gap-3 rounded-xl border border-surface-border bg-surface-muted/40 p-3"
            >
              <AlertTriangle
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  alert.severity === 'warning'
                    ? 'text-amber-600'
                    : alert.severity === 'success'
                      ? 'text-agri-700'
                      : 'text-sky-600'
                }`}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-xs font-semibold text-slate-900">{alert.title}</p>
                  {alert.unread && <Badge variant="warning">New</Badge>}
                </div>
                <p className="mt-0.5 text-xs text-slate-600">{alert.detail}</p>
                <p className="mt-1 text-[10px] text-slate-400">{alert.time}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
