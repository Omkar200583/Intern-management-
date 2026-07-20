<<<<<<< HEAD
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ProjectProgressChart({ data = [] }) {
  if (!data.length) return null;

  const chartData = data.map(p => ({
    name: p.name?.length > 15 ? p.name.slice(0, 15) + '...' : p.name,
    progress: p.progress || 0
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
        <YAxis type="category" dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#334155' }} width={120} />
        <Tooltip
          contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0', fontSize: '13px' }}
          formatter={(value) => [`${value}%`, 'Progress']}
        />
        <Bar dataKey="progress" radius={[0, 6, 6, 0]} fill="#6366f1" />
      </BarChart>
    </ResponsiveContainer>
  );
=======
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ProjectProgressChart({ data = [] }) {
  if (!data.length) return null;

  const chartData = data.map(p => ({
    name: p.name?.length > 15 ? p.name.slice(0, 15) + '...' : p.name,
    progress: p.progress || 0
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
        <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={{ stroke: '#334155' }} />
        <YAxis type="category" dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#334155' }} width={120} />
        <Tooltip
          contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '12px', color: '#e2e8f0', fontSize: '13px' }}
          formatter={(value) => [`${value}%`, 'Progress']}
        />
        <Bar dataKey="progress" radius={[0, 6, 6, 0]} fill="#6366f1" />
      </BarChart>
    </ResponsiveContainer>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}