import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import { db } from '../../core/db';

interface WeekStats {
  focusSessions: number;
  focusMinutes: number;
  workouts: number;
  decisions: number;
  avgDayRating: number;
}

const statConfig = [
  { key: 'focusSessions' as const, label: 'Focus Sessions', icon: '\u{1F3AF}', gradient: 'from-indigo-500 to-purple-500' },
  { key: 'focusMinutes' as const, label: 'Focus Minutes', icon: '\u23F1', gradient: 'from-cyan-500 to-blue-500' },
  { key: 'workouts' as const, label: 'Workouts', icon: '\u{1F4AA}', gradient: 'from-orange-500 to-amber-500' },
  { key: 'decisions' as const, label: 'Decisions', icon: '\u26A1', gradient: 'from-pink-500 to-rose-500' },
  { key: 'avgDayRating' as const, label: 'Day Score', icon: '\u2B50', gradient: 'from-yellow-500 to-orange-500' },
];

export default function RealityDashboard() {
  const [stats, setStats] = useState<WeekStats>({ focusSessions: 0, focusMinutes: 0, workouts: 0, decisions: 0, avgDayRating: 0 });
  const [dailyData, setDailyData] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);

  useEffect(() => {
    const load = async () => {
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const [sessions, workouts, decisions, days] = await Promise.all([
        db.sessions.where('timestamp').above(weekAgo).toArray(),
        db.workouts.where('timestamp').above(weekAgo).toArray(),
        db.decisions.where('timestamp').above(weekAgo).toArray(),
        db.days.where('timestamp').above(weekAgo).toArray(),
      ]);
      const completed = sessions.filter((s) => s.completed);
      const avgRating = days.length > 0 ? Math.round((days.reduce((a, d) => a + d.rating, 0) / days.length) * 10) / 10 : 0;
      setStats({
        focusSessions: completed.length,
        focusMinutes: Math.round(completed.reduce((a, s) => a + s.duration, 0) / 60),
        workouts: workouts.length,
        decisions: decisions.length,
        avgDayRating: avgRating,
      });

      // Build daily activity counts
      const counts = [0, 0, 0, 0, 0, 0, 0];
      const allItems = [...sessions, ...workouts, ...decisions].map((i) => i.timestamp);
      allItems.forEach((ts) => {
        const day = new Date(ts).getDay();
        const adjustedDay = day === 0 ? 6 : day - 1; // Mon=0
        counts[adjustedDay]++;
      });
      setDailyData(counts);
    };
    load();
  }, []);

  const maxDaily = useMemo(() => Math.max(...dailyData, 1), [dailyData]);
  const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div>
        <h2 className="text-xl font-bold">Reality Check</h2>
        <p className="text-xs text-[var(--muted)] mt-0.5">Last 7 days</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
        {statConfig.map((s, i) => (
          <motion.div
            key={s.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="flex flex-col items-center gap-2 py-5 sm:py-6 text-center">
              <span className="text-xl">{s.icon}</span>
              <span className="text-2xl sm:text-3xl font-bold tabular-nums">{stats[s.key]}</span>
              <span className="text-[10px] sm:text-xs text-[var(--muted)] font-medium">{s.label}</span>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Activity chart */}
      <Card className="flex flex-col gap-4">
        <p className="text-sm font-semibold">Weekly Activity</p>
        <div className="flex items-end justify-between gap-1.5 sm:gap-3 h-28 sm:h-32">
          {dayLabels.map((day, i) => {
            const h = (dailyData[i] / maxDaily) * 100;
            const isToday = new Date().getDay() === (i === 6 ? 0 : i + 1);
            return (
              <div key={day} className="flex flex-col items-center gap-1.5 flex-1 h-full justify-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max(h, 8)}%` }}
                  transition={{ delay: i * 0.05, duration: 0.4, ease: 'easeOut' }}
                  className={`w-full rounded-lg ${isToday
                    ? 'bg-gradient-to-t from-[var(--gradient-start)] to-[var(--gradient-end)] shadow-sm shadow-[var(--primary-glow)]'
                    : 'bg-[var(--primary)]/15'
                  }`}
                />
                <span className={`text-[10px] font-medium ${isToday ? 'text-[var(--primary)]' : 'text-[var(--muted)]'}`}>{day}</span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
