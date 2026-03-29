import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import { db, type Skill } from '../../core/db';
import { Plus, Target, ChevronRight } from 'lucide-react';

export default function SkillBuilder() {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', parentId: '' });

  const load = async () => {
    const all = await db.skills.orderBy('timestamp').reverse().toArray();
    setSkills(all);
  };
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!form.name.trim()) return;
    await db.skills.add({ name: form.name, parentId: form.parentId ? Number(form.parentId) : null, progress: 0, timestamp: Date.now() });
    setForm({ name: '', parentId: '' }); setShowAdd(false); load();
  };

  const updateProgress = async (id: number, progress: number) => {
    await db.skills.update(id, { progress: Math.min(100, Math.max(0, progress)) }); load();
  };

  const rootSkills = skills.filter((s) => s.parentId === null);
  const getChildren = (parentId: number) => skills.filter((s) => s.parentId === parentId);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Skills</h2>
        <Button size="sm" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5"><Plus size={14} /> Add</Button>
      </div>

      {rootSkills.length === 0 ? (
        <Card className="text-center py-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center">
              <Target size={24} className="text-blue-400" />
            </div>
            <div>
              <p className="font-medium text-sm">No skills tracked</p>
              <p className="text-[var(--muted)] text-xs mt-0.5">Start building your skill tree</p>
            </div>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {rootSkills.map((skill, i) => (
            <motion.div key={skill.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{skill.name}</span>
                  <span className="text-xs font-bold text-[var(--primary)] tabular-nums">{skill.progress}%</span>
                </div>
                {/* Progress bar */}
                <div className="h-2 bg-[var(--surface-border)] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-[var(--gradient-start)] to-[var(--gradient-end)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${skill.progress}%` }}
                    transition={{ duration: 0.6, ease: 'easeOut' }}
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => updateProgress(skill.id!, skill.progress + 10)}>+10%</Button>
                  <Button size="sm" variant="ghost" onClick={() => updateProgress(skill.id!, skill.progress - 10)}>-10%</Button>
                </div>

                {/* Sub-skills */}
                {getChildren(skill.id!).length > 0 && (
                  <div className="mt-1 flex flex-col gap-2 pl-3 border-l-2 border-[var(--surface-border)]">
                    {getChildren(skill.id!).map((sub) => (
                      <div key={sub.id} className="flex items-center gap-3">
                        <ChevronRight size={12} className="text-[var(--muted)] shrink-0" />
                        <span className="text-sm flex-1 min-w-0 truncate">{sub.name}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="w-16 sm:w-24 h-1.5 bg-[var(--surface-border)] rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${sub.progress}%` }} />
                          </div>
                          <span className="text-[10px] text-[var(--muted)] tabular-nums w-7">{sub.progress}%</span>
                          <motion.button whileTap={{ scale: 0.9 }} onClick={() => updateProgress(sub.id!, sub.progress + 10)}
                            className="w-6 h-6 rounded-md bg-[var(--bg-secondary)] border border-[var(--surface-border)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--primary)] hover:border-[var(--primary)]/20 cursor-pointer text-xs transition-colors">
                            +
                          </motion.button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Skill">
        <div className="flex flex-col gap-4">
          <Input label="Skill name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. TypeScript" />
          {rootSkills.length > 0 && (
            <div>
              <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Parent skill</label>
              <select value={form.parentId} onChange={(e) => setForm({ ...form, parentId: e.target.value })}
                className="w-full bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[var(--primary)]/50 transition-colors">
                <option value="">None (root)</option>
                {rootSkills.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          )}
          <Button variant="gradient" onClick={add} disabled={!form.name.trim()}>Add Skill</Button>
        </div>
      </Modal>
    </div>
  );
}
