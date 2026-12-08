import { CloudRain, CloudSun, Droplets, Thermometer, Wind } from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { useApp } from '../context/AppContext';
import { WEATHER_BY_FARM } from '../data/demoPhase2Data';

export function WeatherPage() {
  const { farms, selectedFarmId, setSelectedFarmId } = useApp();
  const [simulateOutage, setSimulateOutage] = useState(false);

  const weather = WEATHER_BY_FARM[selectedFarmId] || WEATHER_BY_FARM['farm-1'];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weather Intelligence & Rain Forecast"
        subtitle="Combine rain probability, expected rainfall quantity, and crop water demand before postponing irrigation."
        badge={<Badge variant="demo">DEMO FORECAST DATA</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select farm weather location"
              value={selectedFarmId}
              onChange={(e) => setSelectedFarmId(e.target.value)}
              className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-800"
            >
              {farms.map((farm) => (
                <option key={farm.id} value={farm.id}>
                  {farm.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setSimulateOutage((s) => !s)}
              className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-surface-muted"
            >
              {simulateOutage ? 'Restore Weather Feed' : 'Test API Unavailable'}
            </button>
          </div>
        }
      />

      {simulateOutage ? (
        <AlertBanner
          tone="error"
          title="Weather API Unavailable — Safe Fallback Active"
          message="External weather forecast could not be reached. Irrigation decisions fall back safely to live soil moisture thresholds and local ESP32 tank/flow safety rules."
        />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Card className="bg-agri-900 p-5 text-white md:col-span-2">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-agri-200">{weather.location}</p>
                  <p className="mt-1 font-display text-4xl font-bold">{weather.tempC}°C</p>
                  <p className="mt-1 text-sm text-agri-100">{weather.condition}</p>
                </div>
                <CloudSun className="h-10 w-10 text-agri-300" />
              </div>
              <div className="mt-5 flex flex-wrap gap-4 text-xs text-agri-100">
                <span className="inline-flex items-center gap-1.5">
                  <Droplets className="h-3.5 w-3.5" />
                  Humidity: {weather.humidityPct}%
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Wind className="h-3.5 w-3.5" />
                  Wind: {weather.windKmh} km/h
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CloudRain className="h-3.5 w-3.5" />
                  Rain: {weather.rainProbabilityPct}% ({weather.expectedRainfallMm} mm)
                </span>
              </div>
            </Card>

            <Card className="p-5 md:col-span-2">
              <p className="text-xs font-bold uppercase tracking-wider text-agri-800">
                Weather-Based Irrigation Recommendation
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">
                {weather.recommendation}
              </p>
              <p className="mt-3 rounded-lg bg-surface-muted p-2.5 text-[11px] text-slate-600">
                Policy: Rain forecasts never blindly cancel irrigation — the engine weighs
                probability (%), expected rainfall (mm), and crop water demand.
              </p>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="5-Day Forecast Breakdown"
                subtitle="Daily temperature bounds, rain probability, and expected precipitation"
              />
              <CardContent className="space-y-2.5">
                {weather.forecast5Day.map((day) => (
                  <div
                    key={day.day}
                    className="flex items-center justify-between rounded-xl border border-surface-border bg-surface-muted/50 px-4 py-3 text-xs"
                  >
                    <div className="w-24 font-bold text-slate-900">{day.day}</div>
                    <div className="flex-1 text-slate-600">{day.condition}</div>
                    <div className="inline-flex items-center gap-1 font-semibold text-sky-700">
                      <CloudRain className="h-3.5 w-3.5" />
                      {day.rainPct}% ({day.rainMm} mm)
                    </div>
                    <div className="ml-4 inline-flex items-center gap-1 font-bold text-slate-900">
                      <Thermometer className="h-3.5 w-3.5 text-agri-700" />
                      {day.high}° / {day.low}°
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                title="5-Day Rain Probability (%)"
                subtitle="Demo forecast dataset (OpenWeather API integrates in Phase 4)"
              />
              <CardContent>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={weather.forecast5Day}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                      <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} />
                      <YAxis domain={[0, 100]} unit="%" tick={{ fontSize: 12, fill: '#64748B' }} />
                      <Tooltip />
                      <Bar
                        dataKey="rainPct"
                        name="Rain Probability (%)"
                        fill="#0284C7"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
