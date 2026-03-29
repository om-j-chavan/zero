import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { db, type Dump } from '../../core/db';
import { Sparkles } from 'lucide-react';

function categorize(text: string): Dump['category'] {
  const lower = text.toLowerCase();
  if (lower.includes('need to') || lower.includes('must') || lower.includes('should') || lower.includes('todo')) return 'task';
  if (lower.includes('idea') || lower.includes('what if') || lower.includes('maybe')) return 'idea';
  if (lower.includes('remind') || lower.includes("don't forget") || lower.includes('remember')) return 'reminder';
  return 'other';
}

const categoryStyles: Record<string, { label: string; color: string; bg: string; border: string }> = {
  task: { label: 'Task', color: 'text-indigo-400', bg: 'bg-indigo-500/8', border: 'border-indigo-500/15' },
  idea: { label: 'Idea', color: 'text-amber-400', bg: 'bg-amber-500/8', border: 'border-amber-500/15' },
  reminder: { label: 'Reminder', color: 'text-emerald-400', bg: 'bg-emerald-500/8', border: 'border-emerald-500/15' },
  other: { label: 'Note', color: 'text-[var(--muted)]', bg: 'bg-[var(--muted)]/5', border: 'border-[var(--muted)]/10' },
};

export default function MentalDump() {
  const [text, setText] = useState('');
  const [dumps, setDumps] = useState<Dump[]>([]);

  const loadDumps = async () => {
    const all = await db.dumps.orderBy('timestamp').reverse().limit(50).toArray();
    setDumps(all);
  };

  useEffect(() => { loadDumps(); }, []);

  const processDump = async () => {
    if (!text.trim()) return;
    const lines = text.split('\n').filter((l) => l.trim());
    const entries = lines.map((line) => ({ raw: line.trim(), category: categorize(line), processed: true, timestamp: Date.now() }));
    await db.dumps.bulkAdd(entries);
    setText('');
    loadDumps();
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <h2 className="text-xl font-bold">Brain Dump</h2>

      <Card className="flex flex-col gap-4">
        <div>
          <p className="font-medium text-sm mb-0.5">Dump everything</p>
          <p className="text-xs text-[var(--muted)]">One thought per line. We'll categorize them.</p>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="I need to finish the report&#10;What if we tried a different approach?&#10;Remind me to call mom"
          className="bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-3 text-sm text-[var(--text)] outline-none resize-none h-36 focus:border-[var(--primary)]/50 focus:shadow-[0_0_0_3px_var(--primary-glow)] transition-all placeholder:text-[var(--muted)]/40"
        />
        <Button variant="gradient" onClick={processDump} disabled={!text.trim()} className="flex items-center justify-center gap-2">
          <Sparkles size={16} /> Process
        </Button>
      </Card>

      {dumps.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider">Processed</p>
          {dumps.map((d, i) => {
            const style = categoryStyles[d.category];
            return (
              <motion.div key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
                <Card className="flex items-start justify-between gap-3 text-sm py-3.5">
                  <span className="text-[var(--text-secondary)] leading-relaxed min-w-0">{d.raw}</span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md shrink-0 border ${style.color} ${style.bg} ${style.border}`}>
                    {style.label}
                  </span>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
