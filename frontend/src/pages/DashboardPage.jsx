import { Cpu, Droplets, Gauge, Power, Sprout, Waves } from 'lucide-react';
import { useState } from 'react';
import { DecisionLogCard } from '../components/dashboard/DecisionLogCard';
import { MoistureTrendChart } from '../components/dashboard/MoistureTrendChart';
import { WaterUsageChart } from '../components/dashboard/WaterUsageChart';
import { WeatherAlertsPanel } from '../components/dashboard/WeatherAlertsPanel';
import { ZoneStatusGrid } from '../components/dashboard/ZoneStatusGrid';
import { DataSourceBanner } from '../components/ui/DataSourceBanner';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { useApp } from '../context/AppContext';
import {
  DEMO_DECISION_LOGS,
  DEMO_MOISTURE_HISTORY,
  DEMO_WATER_USAGE_WEEKLY,
  DEMO_WEATHER,
} from '../data/demoDashboardData';

export function DashboardPage() {
  const {
    t,
    dataSourceMode,
    selectedFarmId,
    setSelectedFarmId,
    farms,
    fields,
    alerts,
    tankLevelPct,
  } = useApp();
  const [zoneFilter, setZoneFilter] = useState('ALL');

  const activeFarm = farms.find((f) => f.id === selectedFarmId) || farms[0];
  const farmZones = activeFarm ? fields.filter((z) => z.farmId === activeFarm.id) : fields;
  const visibleZones =
    zoneFilter === 'ALL' ? farmZones : farmZones.filter((z) => z.pumpStatus === zoneFilter);

  const avgMoisture = farmZones.length
    ? Math.round(farmZones.reduce((sum, z) => sum + z.moisturePct, 0) / farmZones.length)
    : 0;
  const totalWaterToday = farmZones.reduce((sum, z) => sum + z.waterUsedTodayL, 0);
  const activePumpsCount = farmZones.filter((z) => z.pumpStatus === 'ON').length;
  const onlineDevicesCount = farmZones.filter((z) => z.deviceOnline).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title={t.dashboard.title}
        subtitle={t.dashboard.subtitle}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="farm-selector" className="sr-only">
              Select Farm
            </label>
            <select
              id="farm-selector"
              value={activeFarm?.id || ''}
              onChange={(e) => setSelectedFarmId(e.target.value)}
              className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs focus:border-agri-600 focus:outline-none"
            >
              {farms.map((farm) => (
                <option key={farm.id} value={farm.id}>
                  {farm.name} ({farm.areaAcres} ac)
                </option>
              ))}
            </select>

            <select
              aria-label="Filter zones by pump status"
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 shadow-xs focus:border-agri-600 focus:outline-none"
            >
              <option value="ALL">All Zones ({farmZones.length})</option>
              <option value="ON">Pump Active</option>
              <option value="POSTPONED">Postponed</option>
              <option value="OFF">Standby</option>
            </select>
          </div>
        }
      />

      <DataSourceBanner
        mode={dataSourceMode}
        title={t.dashboard.demoBannerTitle}
        description={`${t.dashboard.demoBannerBody}${
          activeFarm ? ` Viewing: ${activeFarm.name} — ${activeFarm.location}.` : ''
        }`}
      />

      <section
        aria-label="Key Performance Indicators"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6"
      >
        <StatCard
          label={t.dashboard.kpis.farmsAndFields}
          value={`${farms.length} / ${fields.length}`}
          helper={activeFarm ? `${activeFarm.areaAcres} acres selected` : 'No farm selected'}
          icon={Sprout}
          statusText="Configured"
          statusVariant="success"
        />
        <StatCard
          label={t.dashboard.kpis.avgMoisture}
          value={avgMoisture}
          unit="%"
          helper="Crop-weighted mean"
          icon={Gauge}
          isDemo
        />
        <StatCard
          label={t.dashboard.kpis.tankLevel}
          value={tankLevelPct}
          unit="%"
          helper={`${Math.round((tankLevelPct / 100) * 15000).toLocaleString()} L available`}
          icon={Waves}
          statusText={tankLevelPct < 20 ? 'Low' : 'Safe'}
          statusVariant={tankLevelPct < 20 ? 'danger' : 'success'}
          isDemo
        />
        <StatCard
          label={t.dashboard.kpis.waterToday}
          value={totalWaterToday.toLocaleString()}
          unit="L"
          helper={`Across ${farmZones.length} farm zone(s)`}
          icon={Droplets}
          isDemo
        />
        <StatCard
          label={t.dashboard.kpis.activePumps}
          value={`${activePumpsCount} / ${farmZones.length}`}
          helper={
            activePumpsCount > 0 ? 'Irrigation cycle running' : 'All farm pumps standby'
          }
          icon={Power}
          statusText={activePumpsCount > 0 ? 'Irrigating' : 'Idle'}
          statusVariant={activePumpsCount > 0 ? 'success' : 'neutral'}
          isDemo
        />
        <StatCard
          label={t.dashboard.kpis.onlineDevices}
          value={`${onlineDevicesCount} / ${farmZones.length}`}
          helper="Local ESP32 safety enabled"
          icon={Cpu}
          statusText={
            onlineDevicesCount < farmZones.length ? 'Offline Mode' : 'All Online'
          }
          statusVariant={onlineDevicesCount < farmZones.length ? 'warning' : 'success'}
          isDemo
        />
      </section>

      <ZoneStatusGrid zones={visibleZones} title={t.dashboard.sections.zoneStatus} />

      <section className="grid gap-6 lg:grid-cols-2">
        <MoistureTrendChart
          data={DEMO_MOISTURE_HISTORY}
          title={t.dashboard.sections.moistureTrend}
        />
        <WaterUsageChart
          data={DEMO_WATER_USAGE_WEEKLY}
          title={t.dashboard.sections.waterUsage}
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DecisionLogCard
            logs={DEMO_DECISION_LOGS}
            title={t.dashboard.sections.decisionLog}
          />
        </div>
        <WeatherAlertsPanel
          weather={DEMO_WEATHER}
          alerts={alerts.slice(0, 3)}
          weatherTitle={t.dashboard.sections.weatherSnapshot}
          alertsTitle={t.dashboard.sections.recentAlerts}
        />
      </section>
    </div>
  );
}
