import { Download, Droplets, TrendingDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertBanner } from '../components/ui/AlertBanner';
import { Badge } from '../components/ui/Badge';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { useApp } from '../context/AppContext';

const TIMEFRAME_DATA = {
  daily: [
    { label: '06:00', automatedL: 920, manualBaselineL: 1250 },
    { label: '10:00', automatedL: 640, manualBaselineL: 950 },
    { label: '14:00', automatedL: 940, manualBaselineL: 1200 },
    { label: '18:00', automatedL: 710, manualBaselineL: 1000 },
  ],
  weekly: [
    { label: 'Mon', automatedL: 2850, manualBaselineL: 3700 },
    { label: 'Tue', automatedL: 3100, manualBaselineL: 3850 },
    { label: 'Wed', automatedL: 2400, manualBaselineL: 3600 },
    { label: 'Thu', automatedL: 1950, manualBaselineL: 3450 },
    { label: 'Fri', automatedL: 2900, manualBaselineL: 3800 },
    { label: 'Sat', automatedL: 2650, manualBaselineL: 3500 },
    { label: 'Sun', automatedL: 3210, manualBaselineL: 3900 },
  ],
  monthly: [
    { label: 'Week 1', automatedL: 18400, manualBaselineL: 24500 },
    { label: 'Week 2', automatedL: 17200, manualBaselineL: 23900 },
    { label: 'Week 3', automatedL: 19100, manualBaselineL: 25200 },
    { label: 'Week 4', automatedL: 16800, manualBaselineL: 23400 },
  ],
};

export function AnalyticsPage() {
  const { waterLogs } = useApp();
  const [timeframe, setTimeframe] = useState('weekly');
  const [exportNotice, setExportNotice] = useState(null);

  const chartData = TIMEFRAME_DATA[timeframe];

  const totalAutomated = useMemo(
    () => chartData.reduce((s, d) => s + d.automatedL, 0),
    [chartData]
  );
  const totalBaseline = useMemo(
    () => chartData.reduce((s, d) => s + d.manualBaselineL, 0),
    [chartData]
  );
  const savingsPct =
    totalBaseline > 0 ? Math.round(((totalBaseline - totalAutomated) / totalBaseline) * 100) : 0;

  const cropBreakdown = useMemo(() => {
    const map = {};
    waterLogs.forEach((log) => {
      map[log.crop] = (map[log.crop] || 0) + log.litresUsed;
    });
    return Object.entries(map).map(([crop, litres]) => ({ crop, litres }));
  }, [waterLogs]);

  const exportCsv = () => {
    const headers = ['Date', 'Field', 'Crop', 'Mode', 'Duration (min)', 'Litres Used', 'Avg Flow (L/m)', 'Reason'];
    const rows = waterLogs.map((l) => [
      l.date,
      `"${l.fieldName}"`,
      `"${l.crop}"`,
      l.mode,
      l.durationMins,
      l.litresUsed,
      l.avgFlowLpm,
      `"${l.reason}"`,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `agriflow-water-report-${timeframe}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setExportNotice('Exported CSV report from current workspace water logs.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Water Usage Analytics"
        subtitle="Track daily, weekly, and monthly water consumption, field/crop breakdown, and automated vs. manual records."
        badge={<Badge variant="demo">DEMO COMPARISON DATASET</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-surface-border bg-white p-0.5 text-xs">
              {['daily', 'weekly', 'monthly'].map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`rounded-lg px-3 py-1.5 font-semibold capitalize transition ${
                    timeframe === tf ? 'bg-agri-800 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-agri-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-agri-700"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          </div>
        }
      />

      {exportNotice && (
        <AlertBanner
          tone="success"
          title="CSV Report Downloaded"
          message={exportNotice}
          onDismiss={() => setExportNotice(null)}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label={`Automated Usage (${timeframe})`}
          value={totalAutomated.toLocaleString()}
          unit="L"
          helper="Rule-based threshold cycles"
          icon={Droplets}
          isDemo
        />
        <StatCard
          label={`Manual Baseline (${timeframe})`}
          value={totalBaseline.toLocaleString()}
          unit="L"
          helper="Demo comparison reference"
          icon={Droplets}
          isDemo
        />
        <StatCard
          label="Comparison Delta (Demo Baseline)"
          value={`${savingsPct}%`}
          helper="Calculated strictly against demo baseline dataset"
          icon={TrendingDown}
          statusText="Baseline Valid"
          statusVariant="success"
          isDemo
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title={`Automated vs. Manual Baseline (${timeframe})`}
            subtitle="Litres consumed per period"
            action={<Badge variant="demo">DEMO</Badge>}
          />
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Bar dataKey="automatedL" name="Automated (L)" fill="#1B4D38" radius={[6, 6, 0, 0]} />
                  <Bar
                    dataKey="manualBaselineL"
                    name="Manual Baseline (L)"
                    fill="#B7E4C7"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Crop-Wise Water Consumption"
            subtitle="Aggregated litres across recorded irrigation logs"
            action={<Badge variant="demo">DEMO</Badge>}
          />
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropBreakdown} layout="vertical" margin={{ left: 24 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
                  <XAxis type="number" tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis
                    type="category"
                    dataKey="crop"
                    width={110}
                    tick={{ fontSize: 11, fill: '#334155' }}
                  />
                  <Tooltip />
                  <Bar dataKey="litres" name="Litres Used" fill="#2A7B58" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader title="Historical Irrigation Logs" subtitle="Field-wise duration, volume, and flow rate" />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="border-b border-surface-border bg-surface-muted/70 text-[11px] uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-4 py-3">Field &amp; Crop</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Volume (L)</th>
                <th className="px-4 py-3">Avg Flow</th>
                <th className="px-5 py-3">Decision Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {waterLogs.map((log) => (
                <tr key={log.id} className="hover:bg-surface-muted/40">
                  <td className="px-5 py-3 font-medium text-slate-700">{log.date}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{log.fieldName}</p>
                    <p className="text-[11px] text-slate-500">{log.crop}</p>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={log.mode === 'Automated' ? 'success' : 'info'}>
                      {log.mode}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">{log.durationMins} min</td>
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    {log.litresUsed.toLocaleString()} L
                  </td>
                  <td className="px-4 py-3">{log.avgFlowLpm} L/min</td>
                  <td className="px-5 py-3 text-slate-600">{log.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
