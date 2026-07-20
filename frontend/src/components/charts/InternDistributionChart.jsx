<<<<<<< HEAD
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function InternDistributionChart({ data = [] }) {
  if (!data.length) return null;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius={100}
          innerRadius={40}
          paddingAngle={3}
          dataKey="value"
          stroke="none"
          label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color || '#6366f1'} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0', fontSize: '13px' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
=======
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

export default function InternDistributionChart({ data = [] }) {
  if (!data.length) return null;

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius={100}
          innerRadius={40}
          paddingAngle={3}
          dataKey="value"
          stroke="none"
          label={({ name, value }) => value > 0 ? `${name}: ${value}` : ''}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color || '#6366f1'} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0', fontSize: '13px' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}