import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { db, type Workout } from '../../core/db';
import { AlertTriangle, Dumbbell } from 'lucide-react';

export default function WorkoutTracker() {
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [form, setForm] = useState({ exercise: '', sets: 3, reps: 10, weight: 0, painFlag: false, notes: '' });

  const loadWorkouts = async () => {
    const recent = await db.workouts.orderBy('timestamp').reverse().limit(20).toArray();
    setWorkouts(recent);
  };

  useEffect(() => { loadWorkouts(); }, []);

  const logWorkout = async () => {
    if (!form.exercise.trim()) return;
    await db.workouts.add({ ...form, timestamp: Date.now() });
    setForm({ exercise: '', sets: 3, reps: 10, weight: 0, painFlag: false, notes: '' });
    loadWorkouts();
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <h2 className="text-xl font-bold">Workout</h2>

      <Card className="flex flex-col gap-4">
        <Input label="Exercise" value={form.exercise} onChange={(e) => setForm({ ...form, exercise: e.target.value })} placeholder="e.g. Bench Press" />
        <div className="grid grid-cols-3 gap-2.5">
          <Input label="Sets" type="number" value={form.sets} onChange={(e) => setForm({ ...form, sets: Number(e.target.value) })} />
          <Input label="Reps" type="number" value={form.reps} onChange={(e) => setForm({ ...form, reps: Number(e.target.value) })} />
          <Input label="Weight" type="number" value={form.weight} onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })} />
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer group">
          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${form.painFlag ? 'bg-[var(--danger)]/10 border-[var(--danger)]/40' : 'border-[var(--surface-border)] group-hover:border-[var(--muted)]'}`}>
            {form.painFlag && <span className="text-[var(--danger)] text-xs">{'\u2713'}</span>}
          </div>
          <input type="checkbox" checked={form.painFlag} onChange={(e) => setForm({ ...form, painFlag: e.target.checked })} className="sr-only" />
          <span className="text-sm text-[var(--text-secondary)]">Pain / Discomfort</span>
        </label>

        {form.painFlag && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="flex items-start gap-2.5 bg-[var(--danger)]/5 border border-[var(--danger)]/15 text-[var(--danger)] rounded-xl p-3.5 text-xs">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" />
            <span>Consider reducing weight or switching to a lower-impact alternative.</span>
          </motion.div>
        )}

        <Button variant="gradient" onClick={logWorkout} disabled={!form.exercise.trim()} className="flex items-center justify-center gap-2">
          <Dumbbell size={16} /> Log Workout
        </Button>
      </Card>

      {workouts.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider">Recent</p>
          {workouts.slice(0, 10).map((w, i) => (
            <motion.div key={w.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
              <Card className="flex items-center justify-between gap-3 text-sm py-3.5">
                <div className="min-w-0">
                  <span className="font-semibold text-sm truncate block">{w.exercise}</span>
                  <span className="text-[var(--muted)] text-xs">{w.sets} x {w.reps} @ {w.weight}kg</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {w.painFlag && <div className="w-5 h-5 rounded-md bg-[var(--danger)]/10 flex items-center justify-center"><AlertTriangle size={12} className="text-[var(--danger)]" /></div>}
                  <span className="text-[10px] text-[var(--muted)]">{new Date(w.timestamp).toLocaleDateString()}</span>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
