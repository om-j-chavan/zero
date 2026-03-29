import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import { db, type Learning } from '../../core/db';
import { Plus, BookOpen, Check } from 'lucide-react';

export default function LearnTracker() {
  const [learnings, setLearnings] = useState<Learning[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ topic: '', content: '', applicationField: '', deadline: '' });

  const load = async () => {
    const all = await db.learnings.orderBy('timestamp').reverse().toArray();
    setLearnings(all);
  };

  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!form.topic.trim() || !form.applicationField.trim()) return;
    await db.learnings.add({
      topic: form.topic, content: form.content, applicationField: form.applicationField,
      deadline: form.deadline ? new Date(form.deadline).getTime() : null,
      completed: false, timestamp: Date.now(),
    });
    setForm({ topic: '', content: '', applicationField: '', deadline: '' });
    setShowAdd(false); load();
  };

  const toggleComplete = async (id: number, current: boolean) => {
    await db.learnings.update(id, { completed: !current }); load();
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Learn</h2>
        <Button size="sm" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5">
          <Plus size={14} /> Add
        </Button>
      </div>

      {learnings.length === 0 ? (
        <Card className="text-center py-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
              <BookOpen size={24} className="text-emerald-400" />
            </div>
            <div>
              <p className="font-medium text-sm">Start tracking</p>
              <p className="text-[var(--muted)] text-xs mt-0.5">Record what you learn and where to apply it</p>
            </div>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-2.5">
          {learnings.map((l, i) => (
            <motion.div key={l.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
              <Card className={`flex flex-col gap-2 transition-opacity ${l.completed ? 'opacity-50' : ''}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <span className={`font-semibold text-sm block ${l.completed ? 'line-through' : ''}`}>{l.topic}</span>
                    {l.content && <p className="text-xs text-[var(--muted)] mt-0.5 line-clamp-2">{l.content}</p>}
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => toggleComplete(l.id!, l.completed)}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer transition-all ${
                      l.completed
                        ? 'bg-[var(--success)]/10 text-[var(--success)] border border-[var(--success)]/20'
                        : 'bg-[var(--bg-secondary)] text-[var(--muted)] border border-[var(--surface-border)] hover:border-[var(--primary)]/20'
                    }`}
                  >
                    <Check size={14} />
                  </motion.button>
                </div>
                <div className="flex flex-wrap gap-2 text-[10px]">
                  <span className="px-2 py-0.5 rounded-md bg-[var(--primary)]/8 text-[var(--primary)] border border-[var(--primary)]/15 font-medium">{l.applicationField}</span>
                  {l.deadline && <span className="px-2 py-0.5 rounded-md bg-[var(--warning)]/8 text-[var(--warning)] border border-[var(--warning)]/15 font-medium">Due {new Date(l.deadline).toLocaleDateString()}</span>}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Learning">
        <div className="flex flex-col gap-4">
          <Input label="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="What did you learn?" />
          <div>
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Details</label>
            <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-3 text-sm outline-none resize-none h-20 focus:border-[var(--primary)]/50 transition-all placeholder:text-[var(--muted)]/50"
              placeholder="Key takeaways..." />
          </div>
          <Input label="Apply to (required)" value={form.applicationField} onChange={(e) => setForm({ ...form, applicationField: e.target.value })} placeholder="Where will you use this?" />
          <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} />
          <Button variant="gradient" onClick={add} disabled={!form.topic.trim() || !form.applicationField.trim()}>Save Learning</Button>
        </div>
      </Modal>
    </div>
  );
}
