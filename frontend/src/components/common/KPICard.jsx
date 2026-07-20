<<<<<<< HEAD
import { motion } from 'framer-motion';

export default function KPICard({ icon: Icon, label, value, change, color = 'accent', delay = 0 }) {
  const colorMap = {
    accent: { bg: 'bg-accent/10', text: 'text-accent', glow: 'glow-accent' },
    green: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', glow: 'glow-green' },
    amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', glow: 'glow-amber' },
    red: { bg: 'bg-red-500/10', text: 'text-red-400', glow: 'glow-red' },
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', glow: '' },
    cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', glow: '' },
    purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', glow: '' },
    pink: { bg: 'bg-pink-500/10', text: 'text-pink-400', glow: '' }
  };

  const c = colorMap[color] || colorMap.accent;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`glass-card-hover p-5 ${c.glow}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {change !== undefined && (
            <p className={`text-xs mt-1 ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {change >= 0 ? '+' : ''}{change}% from last week
            </p>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${c.text}`} />
        </div>
      </div>
    </motion.div>
  );
=======
import { motion } from 'framer-motion';

export default function KPICard({ icon: Icon, label, value, change, color = 'accent', delay = 0 }) {
  const colorMap = {
    accent: { bg: 'bg-accent/10', text: 'text-accent', glow: 'glow-accent' },
    green: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', glow: 'glow-green' },
    amber: { bg: 'bg-amber-500/10', text: 'text-amber-400', glow: 'glow-amber' },
    red: { bg: 'bg-red-500/10', text: 'text-red-400', glow: 'glow-red' },
    blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', glow: '' },
    cyan: { bg: 'bg-cyan-500/10', text: 'text-cyan-400', glow: '' },
    purple: { bg: 'bg-purple-500/10', text: 'text-purple-400', glow: '' },
    pink: { bg: 'bg-pink-500/10', text: 'text-pink-400', glow: '' }
  };

  const c = colorMap[color] || colorMap.accent;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className={`glass-card-hover p-5 ${c.glow}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-dark-400 uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
          {change !== undefined && (
            <p className={`text-xs mt-1 ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {change >= 0 ? '+' : ''}{change}% from last week
            </p>
          )}
        </div>
        <div className={`w-11 h-11 rounded-xl ${c.bg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${c.text}`} />
        </div>
      </div>
    </motion.div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}