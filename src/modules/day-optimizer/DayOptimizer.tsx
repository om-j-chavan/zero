import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { db, type DayLog } from '../../core/db';
import { Sparkles } from 'lucide-react';

const ratingEmojis = ['', '\u{1F62D}', '\u{1F614}', '\u{1F615}', '\u{1F610}', '\u{1F642}', '\u{1F60A}', '\u{1F604}', '\u{1F929}', '\u{1F525}', '\u{1F680}'];

export default function DayOptimizer() {
  const [days, setDays] = useState<DayLog[]>([]);
  const [rating, setRating] = useState(7);
  const [activities, setActivities] = useState('');
  const [notes, setNotes] = useState('');
  const [todayLogged, setTodayLogged] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const load = async () => {
    const all = await db.days.orderBy('timestamp').reverse().limit(30).toArray();
    setDays(all);
    setTodayLogged(all.some((d) => d.date === today));
  };
  useEffect(() => { load(); }, []);

  const logDay = async () => {
    await db.days.add({ date: today, rating, activities: activities.split(',').map((a) => a.trim()).filter(Boolean), notes, timestamp: Date.now() });
    setRating(7); setActivities(''); setNotes(''); load();
  };

  const bestDays = [...days].sort((a, b) => b.rating - a.rating).slice(0, 3);
  const activityCounts = bestDays.flatMap((d) => d.activities).reduce<Record<string, number>>((acc, a) => { acc[a] = (acc[a] || 0) + 1; return acc; }, {});
  const topActivities = Object.entries(activityCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <h2 className="text-xl font-bold">Day Score</h2>

      {!todayLogged ? (
        <Card className="flex flex-col gap-5">
          <div>
            <p className="font-medium text-sm mb-0.5">How was today?</p>
            <p className="text-xs text-[var(--muted)]">Rate your day and log your activities.</p>
          </div>

          {/* Rating slider */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{ratingEmojis[rating]}</span>
              <span className="text-4xl sm:text-5xl font-bold text-gradient tabular-nums">{rating}<span className="text-lg text-[var(--muted)] font-normal">/10</span></span>
            </div>
            <input
              type="range" min={1} max={10} value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full max-w-xs accent-[var(--primary)] h-2 rounded-full appearance-none bg-[var(--surface-border)] cursor-pointer"
            />
            <div className="flex justify-between w-full max-w-xs text-[10px] text-[var(--muted)]">
              <span>Terrible</span><span>Amazing</span>
            </div>
          </div>

          <Input label="Activities (comma separated)" value={activities} onChange={(e) => setActivities(e.target.value)} placeholder="exercise, reading, deep work" />
          <textarea
            value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any notes..."
            className="bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-3 text-sm outline-none resize-none h-16 focus:border-[var(--primary)]/50 transition-all placeholder:text-[var(--muted)]/50"
          />
          <Button variant="gradient" onClick={logDay}>Log Day</Button>
        </Card>
      ) : (
        <Card glow className="text-center py-8">
          <div className="flex flex-col items-center gap-2">
            <span className="text-3xl">{'\u2705'}</span>
            <p className="font-semibold text-sm text-[var(--success)]">Today logged!</p>
          </div>
        </Card>
      )}

      {topActivities.length > 0 && (
        <Card className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Sparkles size={14} className="text-[var(--primary)]" />
            <p className="text-sm font-semibold">Best day pattern</p>
          </div>
          <p className="text-xs text-[var(--muted)]">Activities from your highest-rated days</p>
          <div className="flex flex-wrap gap-2">
            {topActivities.map(([activity, count]) => (
              <span key={activity} className="text-xs px-3 py-1.5 rounded-lg bg-[var(--primary)]/8 text-[var(--primary)] border border-[var(--primary)]/15 font-medium">
                {activity} <span className="text-[var(--muted)]">({count}x)</span>
              </span>
            ))}
          </div>
        </Card>
      )}

      {days.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider">History</p>
          {days.slice(0, 14).map((d, i) => (
            <motion.div key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
              <Card className="flex items-center justify-between gap-3 text-sm py-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-lg">{ratingEmojis[d.rating]}</span>
                  <div className="min-w-0">
                    <span className="text-xs text-[var(--muted)] block">{d.date}</span>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {d.activities.slice(0, 3).map((a) => (
                        <span key={a} className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-hover)] text-[var(--muted)]">{a}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <span className="font-bold text-sm text-[var(--primary)] shrink-0 tabular-nums">{d.rating}/10</span>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
