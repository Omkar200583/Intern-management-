<<<<<<< HEAD
import { motion } from 'framer-motion';

export default function ProgressBar({ value, color = 'accent', size = 'md', showLabel = true }) {
  const colorMap = {
    accent: 'bg-accent',
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
    blue: 'bg-blue-500',
    cyan: 'bg-cyan-500',
    purple: 'bg-purple-500'
  };

  const sizeMap = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' };

  return (
    <div className="flex items-center gap-3">
      <div className={`flex-1 ${sizeMap[size]} bg-dark-800 rounded-full overflow-hidden`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full rounded-full ${colorMap[color] || colorMap.accent}`}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-dark-400 w-10 text-right">{Math.round(value)}%</span>
      )}
    </div>
  );
=======
import { motion } from 'framer-motion';

export default function ProgressBar({ value, color = 'accent', size = 'md', showLabel = true }) {
  const colorMap = {
    accent: 'bg-accent',
    green: 'bg-emerald-500',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
    blue: 'bg-blue-500',
    cyan: 'bg-cyan-500',
    purple: 'bg-purple-500'
  };

  const sizeMap = { sm: 'h-1.5', md: 'h-2.5', lg: 'h-3.5' };

  return (
    <div className="flex items-center gap-3">
      <div className={`flex-1 ${sizeMap[size]} bg-dark-800 rounded-full overflow-hidden`}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(100, Math.max(0, value))}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className={`h-full rounded-full ${colorMap[color] || colorMap.accent}`}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-medium text-dark-400 w-10 text-right">{Math.round(value)}%</span>
      )}
    </div>
  );
>>>>>>> f4e3a637e1d7f72e3d83b84d90883987de633499
}