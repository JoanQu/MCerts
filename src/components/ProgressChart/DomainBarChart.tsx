import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface DomainStat {
  domain: string;
  accuracy: number;
  answered: number;
  total: number;
  color: string;
}

interface DomainBarChartProps {
  data: DomainStat[];
}

const CustomTooltip = ({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: DomainStat }[];
}) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-navy-800 border border-navy-600 rounded-xl p-3 text-xs space-y-1 shadow-xl">
        <p className="text-white font-medium max-w-[200px]">{d.domain}</p>
        <p className="text-azure-400">Accuracy: {d.accuracy}%</p>
        <p className="text-slate-400">
          {d.answered}/{d.total} questions answered
        </p>
      </div>
    );
  }
  return null;
};

const SHORT_NAMES: Record<string, string> = {
  'Deploy and maintain Windows client': 'Deploy & Maintain',
  'Manage identity and compliance': 'Identity & Compliance',
  'Manage, maintain, and protect devices': 'Manage Devices',
  'Manage applications': 'Applications',
};

export default function DomainBarChart({ data }: DomainBarChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    name: SHORT_NAMES[d.domain] ?? d.domain,
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e2a3a" />
        <XAxis
          dataKey="name"
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: '#1e2a3a' }}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: '#94a3b8', fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: '#1e2a3a' }}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
        <Bar dataKey="accuracy" radius={[6, 6, 0, 0]} maxBarSize={60}>
          {chartData.map((entry, index) => (
            <Cell key={index} fill={entry.color} fillOpacity={0.85} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
