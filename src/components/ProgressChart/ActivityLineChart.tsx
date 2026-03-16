import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { DailyActivity } from '../../types';

interface ActivityLineChartProps {
  data: DailyActivity[];
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-navy-800 border border-navy-600 rounded-xl p-3 text-xs shadow-xl">
        <p className="text-slate-400">{label}</p>
        <p className="text-azure-400 font-semibold">{payload[0].value} questions</p>
      </div>
    );
  }
  return null;
};

export default function ActivityLineChart({ data }: ActivityLineChartProps) {
  // Show last 14 days (fill gaps with 0)
  const getLast14Days = () => {
    const days: DailyActivity[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const existing = data.find((a) => a.date === dateStr);
      days.push({
        date: dateStr.slice(5), // MM-DD
        questionsAnswered: existing?.questionsAnswered ?? 0,
      });
    }
    return days;
  };

  const chartData = getLast14Days();

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" />
        <XAxis
          dataKey="date"
          tick={{ fill: '#94a3b8', fontSize: 10 }}
          tickLine={false}
          axisLine={{ stroke: '#1e2a3a' }}
          interval={2}
        />
        <YAxis
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: '#1e2a3a' }}
          allowDecimals={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="questionsAnswered"
          stroke="#0078D4"
          strokeWidth={2}
          dot={{ fill: '#0078D4', r: 3 }}
          activeDot={{ r: 5, fill: '#50E6FF' }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
