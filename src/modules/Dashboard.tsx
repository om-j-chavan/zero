import { motion } from 'framer-motion';
import Card from '../components/Card';
import Button from '../components/Button';
import Icon from '../components/Icon';
import { useAppStore } from '../store/appStore';
import { moduleRegistry } from '../core/moduleRegistry';

const moduleAccents: Record<string, { gradient: string; bg: string }> = {
  'action-engine': { gradient: 'from-indigo-500 to-purple-500', bg: 'bg-indigo-500/10' },
  'overthinking-breaker': { gradient: 'from-pink-500 to-rose-500', bg: 'bg-pink-500/10' },
  'workout-tracker': { gradient: 'from-orange-500 to-amber-500', bg: 'bg-orange-500/10' },
  'mental-dump': { gradient: 'from-teal-500 to-emerald-500', bg: 'bg-teal-500/10' },
  'focus-timer': { gradient: 'from-cyan-500 to-blue-500', bg: 'bg-cyan-500/10' },
  'reality-dashboard': { gradient: 'from-violet-500 to-indigo-500', bg: 'bg-violet-500/10' },
  'learn-tracker': { gradient: 'from-green-500 to-emerald-500', bg: 'bg-green-500/10' },
  'expense-analyzer': { gradient: 'from-yellow-500 to-orange-500', bg: 'bg-yellow-500/10' },
  'skill-builder': { gradient: 'from-blue-500 to-cyan-500', bg: 'bg-blue-500/10' },
  'day-optimizer': { gradient: 'from-rose-500 to-pink-500', bg: 'bg-rose-500/10' },
};

function getGreeting() {
  const h = new Date().getHours();
  if (h < 5) return 'Late night?';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  if (h < 21) return 'Good evening';
  return 'Night owl mode';
}

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.04 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] } },
};

export default function Dashboard() {
  const { enabledModules, setCurrentModule } = useAppStore();
  const enabled = moduleRegistry.filter((m) => enabledModules[m.id]);

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Hero section */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-4"
      >
        <div>
          <p className="text-[var(--muted)] text-sm font-medium mb-1">{getGreeting()}</p>
          <h2 className="text-2xl sm:text-3xl font-bold">
            What's <span className="text-gradient">next</span>?
          </h2>
        </div>

        {/* CTA Button */}
        <motion.button
          whileTap={{ scale: 0.97 }}
          whileHover={{ scale: 1.01 }}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          onClick={() => setCurrentModule('action-engine')}
          className="relative w-full py-4 rounded-2xl overflow-hidden cursor-pointer group"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[var(--gradient-start)] to-[var(--gradient-end)] animate-gradient opacity-90 group-hover:opacity-100 transition-opacity" />
          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/5 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity" />
          <span className="relative z-10 text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2">
            <Icon name="Zap" size={18} />
            Tell me what to do
          </span>
        </motion.button>
      </motion.div>

      {/* Module Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3"
      >
        {enabled.map((mod) => {
          const accent = moduleAccents[mod.id] || { gradient: 'from-blue-500 to-cyan-500', bg: 'bg-blue-500/10' };
          return (
            <motion.div key={mod.id} variants={itemVariants}>
              <Card
                hoverable
                className="cursor-pointer flex flex-col items-center gap-2.5 sm:gap-3 text-center py-5 sm:py-7 h-full"
                onClick={() => setCurrentModule(mod.id)}
              >
                <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl ${accent.bg} flex items-center justify-center`}>
                  <div className={`bg-gradient-to-br ${accent.gradient} bg-clip-text`}>
                    <Icon name={mod.icon} size={20} className="text-[var(--primary)] sm:w-[22px] sm:h-[22px]" />
                  </div>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs sm:text-sm font-semibold leading-tight">{mod.name}</span>
                  <span className="text-[10px] sm:text-xs text-[var(--muted)] leading-tight hidden sm:block">{mod.description}</span>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
