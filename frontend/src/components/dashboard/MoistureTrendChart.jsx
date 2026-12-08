import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge } from '../ui/Badge';
import { Card, CardContent, CardHeader } from '../ui/Card';

export function MoistureTrendChart({ data, title }) {
  return (
    <Card>
      <CardHeader
        title={title}
        subtitle="Calibrated moisture percentage across active zones"
        action={<Badge variant="demo">DEMO DATA</Badge>}
      />
      <CardContent>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8E5" />
              <XAxis dataKey="time" tick={{ fontSize: 12, fill: '#64748B' }} />
              <YAxis domain={[20, 90]} unit="%" tick={{ fontSize: 12, fill: '#64748B' }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '10px',
                  border: '1px solid #E2E8E5',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <ReferenceLine
                y={45}
                stroke="#D97706"
                strokeDasharray="4 4"
                label={{ value: 'Tomato Min (45%)', position: 'insideTopRight', fill: '#B45309', fontSize: 11 }}
              />
              <Line
                type="monotone"
                dataKey="rice"
                name="Zone A — Rice"
                stroke="#1B4D38"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="tomato"
                name="Zone B — Tomato"
                stroke="#52B788"
                strokeWidth={2.5}
                dot={{ r: 3 }}
              />
              <Line
                type="monotone"
                dataKey="groundnut"
                name="Zone C — Groundnut"
                stroke="#0284C7"
                strokeWidth={2}
                dot={{ r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
