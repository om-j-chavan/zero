import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import { db, type Expense } from '../../core/db';
import { Plus, TrendingUp } from 'lucide-react';

const CONVERSIONS = [
  { unit: 'coffees', value: 150, emoji: '\u2615' },
  { unit: 'meals', value: 300, emoji: '\u{1F35B}' },
  { unit: 'movies', value: 250, emoji: '\u{1F3AC}' },
  { unit: 'books', value: 400, emoji: '\u{1F4DA}' },
];

export default function ExpenseAnalyzer() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ amount: 0, description: '', category: 'food' });

  const load = async () => {
    const all = await db.expenses.orderBy('timestamp').reverse().limit(50).toArray();
    setExpenses(all);
  };
  useEffect(() => { load(); }, []);

  const add = async () => {
    if (!form.description.trim() || form.amount <= 0) return;
    await db.expenses.add({ amount: form.amount, currency: 'INR', description: form.description, category: form.category, timestamp: Date.now() });
    setForm({ amount: 0, description: '', category: 'food' }); setShowAdd(false); load();
  };

  const totalMonth = expenses.filter((e) => e.timestamp > Date.now() - 30 * 24 * 60 * 60 * 1000).reduce((a, e) => a + e.amount, 0);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Expenses</h2>
        <Button size="sm" onClick={() => setShowAdd(true)} className="flex items-center gap-1.5"><Plus size={14} /> Add</Button>
      </div>

      {/* Total card */}
      <Card glow className="flex flex-col items-center gap-3 py-7 sm:py-8">
        <div className="flex items-center gap-2 text-xs text-[var(--muted)] font-medium">
          <TrendingUp size={14} /> This month
        </div>
        <span className="text-3xl sm:text-4xl font-bold text-gradient tabular-nums">{'\u20B9'}{totalMonth.toLocaleString()}</span>
        <div className="flex flex-wrap justify-center gap-3 mt-1">
          {CONVERSIONS.map((c) => (
            <span key={c.unit} className="text-xs text-[var(--muted)] flex items-center gap-1">
              <span>{c.emoji}</span> {Math.round(totalMonth / c.value)} {c.unit}
            </span>
          ))}
        </div>
      </Card>

      {expenses.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider">History</p>
          {expenses.map((e, i) => (
            <motion.div key={e.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
              <Card className="flex items-center justify-between gap-3 text-sm py-3.5">
                <div className="min-w-0">
                  <span className="font-semibold text-sm truncate block">{e.description}</span>
                  <span className="text-[10px] text-[var(--muted)]">{e.category} &middot; {new Date(e.timestamp).toLocaleDateString()}</span>
                </div>
                <span className="font-semibold text-sm shrink-0 tabular-nums">{'\u20B9'}{e.amount.toLocaleString()}</span>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Expense">
        <div className="flex flex-col gap-4">
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What for?" />
          <Input label="Amount (INR)" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} />
          <div>
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Category</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-[var(--primary)]/50 transition-colors">
              <option value="food">Food</option>
              <option value="transport">Transport</option>
              <option value="entertainment">Entertainment</option>
              <option value="shopping">Shopping</option>
              <option value="bills">Bills</option>
              <option value="other">Other</option>
            </select>
          </div>
          <Button variant="gradient" onClick={add} disabled={!form.description.trim() || form.amount <= 0}>Save</Button>
        </div>
      </Modal>
    </div>
  );
}
