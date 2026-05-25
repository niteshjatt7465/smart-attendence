import { motion } from 'framer-motion';
import { AnimatedCounter } from '@/components/effects/AnimatedCounter';
import { cn } from '@/lib/utils';

const gradients = {
  blue: 'from-blue-600/20 to-blue-900/10 border-blue-500/30',
  purple: 'from-purple-600/20 to-purple-900/10 border-purple-500/30',
  cyan: 'from-cyan-600/20 to-cyan-900/10 border-cyan-500/30',
  green: 'from-emerald-600/20 to-emerald-900/10 border-emerald-500/30',
};

export function StatCard({ title, value, suffix, icon: Icon, gradient = 'blue', delay = 0 }) {
  return (
    <motion.div
      className={cn('glass-panel rounded-2xl p-6 border card-3d float-3d bg-gradient-to-br', gradients[gradient])}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -4 }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-white/50 mb-2">{title}</p>
          <p className="text-3xl font-display font-bold text-white">
            <AnimatedCounter value={value} suffix={suffix} />
          </p>
        </div>
        <div className="p-3 rounded-xl bg-white/5 border border-white/10">
          <Icon className="w-6 h-6 text-white/80" />
        </div>
      </div>
    </motion.div>
  );
}
