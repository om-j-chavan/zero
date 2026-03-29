import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import { useAppStore } from '../../store/appStore';
import { db, type Task } from '../../core/db';
import { Check, SkipForward, Plus } from 'lucide-react';

interface ScoredTask extends Task {
  score: number;
}

function scoreTask(
  task: Task,
  energy: 'low' | 'medium' | 'high',
  availableMinutes: number,
  preferredCategory: string
): number {
  let score = 0;
  const energyMap = { low: 0, medium: 1, high: 2 };
  score += 2 - Math.abs(energyMap[task.energyLevel] - energyMap[energy]);
  if (task.timeMinutes <= availableMinutes) score += 2;
  else if (task.timeMinutes <= availableMinutes * 1.5) score += 1;
  if (preferredCategory && task.category === preferredCategory) score += 2;
  score += Math.max(-2, Math.min(2, task.feedbackScore));
  if (task.lastUsed) {
    const hoursSince = (Date.now() - task.lastUsed) / (1000 * 60 * 60);
    if (hoursSince < 2) score -= 2;
    else if (hoursSince < 8) score -= 1;
  }
  return score;
}

const energyLabels = { low: 'Chill', medium: 'Normal', high: 'Fired up' };
const energyEmoji = { low: '\u{1F30A}', medium: '\u26A1', high: '\u{1F525}' };

export default function ActionEngine() {
  const { userPreferences, setUserPreferences } = useAppStore();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [suggestions, setSuggestions] = useState<ScoredTask[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', category: 'work', energyLevel: 'medium' as const, timeMinutes: 30 });

  const loadTasks = useCallback(async () => {
    const all = await db.tasks.where('completed').equals(0).toArray();
    setTasks(all);
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const generateSuggestions = useCallback(() => {
    const scored = tasks.map((t) => ({
      ...t,
      score: scoreTask(t, userPreferences.energyLevel, userPreferences.availableMinutes, userPreferences.preferredCategory),
    }));
    scored.sort((a, b) => b.score - a.score);
    setSuggestions(scored.slice(0, 3));
  }, [tasks, userPreferences]);

  useEffect(() => { generateSuggestions(); }, [generateSuggestions]);

  const addTask = async () => {
    if (!newTask.title.trim()) return;
    await db.tasks.add({ ...newTask, completed: false, feedbackScore: 0, lastUsed: null, timestamp: Date.now() });
    setNewTask({ title: '', category: 'work', energyLevel: 'medium', timeMinutes: 30 });
    setShowAdd(false);
    loadTasks();
  };

  const completeTask = async (task: ScoredTask, rating: number) => {
    await db.tasks.update(task.id!, { lastUsed: Date.now(), feedbackScore: task.feedbackScore + rating });
    await db.feedback.add({ taskId: task.id!, rating, timestamp: Date.now() });
    loadTasks();
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Action Engine</h2>
        <Button size="sm" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5">
          <Plus size={14} /> Add Task
        </Button>
      </div>

      {/* Context: Energy + Time */}
      <Card>
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2.5">Energy level</p>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as const).map((level) => {
                const active = userPreferences.energyLevel === level;
                return (
                  <motion.button
                    key={level}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setUserPreferences({ energyLevel: level })}
                    className={`py-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all duration-200 flex flex-col items-center gap-1 ${
                      active
                        ? 'bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/25 shadow-sm shadow-[var(--primary-glow)]'
                        : 'bg-[var(--bg-secondary)] text-[var(--muted)] border border-[var(--surface-border)] hover:border-[var(--primary)]/15 hover:text-[var(--text-secondary)]'
                    }`}
                  >
                    <span className="text-base">{energyEmoji[level]}</span>
                    <span>{energyLabels[level]}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2">Time available</p>
            <div className="flex flex-wrap gap-2">
              {[15, 30, 60, 120].map((m) => {
                const active = userPreferences.availableMinutes === m;
                return (
                  <motion.button
                    key={m}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setUserPreferences({ availableMinutes: m })}
                    className={`px-4 py-2 rounded-xl text-xs font-medium cursor-pointer transition-all duration-200 ${
                      active
                        ? 'bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/25'
                        : 'bg-[var(--bg-secondary)] text-[var(--muted)] border border-[var(--surface-border)] hover:text-[var(--text-secondary)]'
                    }`}
                  >
                    {m < 60 ? `${m}m` : `${m / 60}h`}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </Card>

      {/* Suggestions */}
      {suggestions.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider">Suggested for you</p>
          {suggestions.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
            >
              <Card className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className="font-semibold text-sm leading-tight block">{task.title}</span>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-[var(--muted)]">
                      <span>{task.timeMinutes}m</span>
                      <span>{task.energyLevel}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-medium px-2.5 py-1 rounded-lg bg-[var(--primary)]/8 text-[var(--primary)] border border-[var(--primary)]/15 shrink-0">
                    {task.category}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => completeTask(task, 1)} className="flex items-center gap-1.5">
                    <Check size={14} /> Done
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => completeTask(task, -1)} className="flex items-center gap-1.5">
                    <SkipForward size={14} /> Skip
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center">
              <Plus size={24} className="text-[var(--primary)]" />
            </div>
            <div>
              <p className="font-medium text-sm">No tasks yet</p>
              <p className="text-[var(--muted)] text-xs mt-0.5">Add some to get personalized suggestions</p>
            </div>
          </div>
        </Card>
      )}

      {/* Add Task Modal */}
      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Task">
        <div className="flex flex-col gap-4">
          <Input label="Task name" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} placeholder="What needs doing?" />
          <div>
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Category</label>
            <select value={newTask.category} onChange={(e) => setNewTask({ ...newTask, category: e.target.value })} className="w-full bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[var(--primary)]/50 transition-colors">
              <option value="work">Work</option>
              <option value="health">Health</option>
              <option value="learning">Learning</option>
              <option value="personal">Personal</option>
              <option value="creative">Creative</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Energy needed</label>
            <div className="grid grid-cols-3 gap-2">
              {(['low', 'medium', 'high'] as const).map((l) => (
                <Button key={l} variant={newTask.energyLevel === l ? 'primary' : 'secondary'} size="sm" onClick={() => setNewTask({ ...newTask, energyLevel: l })}>
                  {energyLabels[l]}
                </Button>
              ))}
            </div>
          </div>
          <Input label="Time (minutes)" type="number" value={newTask.timeMinutes} onChange={(e) => setNewTask({ ...newTask, timeMinutes: Number(e.target.value) })} />
          <Button onClick={addTask} variant="gradient" className="mt-1">Add Task</Button>
        </div>
      </Modal>
    </div>
  );
}
