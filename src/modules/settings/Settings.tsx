import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { useAppStore } from '../../store/appStore';
import { useThemeStore, type Theme } from '../../store/themeStore';
import { moduleRegistry } from '../../core/moduleRegistry';
import { db } from '../../core/db';
import Icon from '../../components/Icon';
import { Download, Upload, Trash2 } from 'lucide-react';

const themes: { id: Theme; name: string; bg: string; surface: string; accent: string }[] = [
  { id: 'dark', name: 'Dark', bg: '#07090E', surface: '#111623', accent: '#6366F1' },
  { id: 'light', name: 'Light', bg: '#F8FAFC', surface: '#FFFFFF', accent: '#4F46E5' },
  { id: 'amoled', name: 'AMOLED', bg: '#000000', surface: '#0A0A0A', accent: '#22C55E' },
  { id: 'warm', name: 'Warm', bg: '#0F0D0A', surface: '#1E1914', accent: '#F59E0B' },
];

export default function Settings() {
  const { enabledModules, toggleModule } = useAppStore();
  const { theme, setTheme } = useThemeStore();

  const exportData = async () => {
    const data: Record<string, any> = {};
    const tables = ['tasks', 'feedback', 'workouts', 'rules', 'decisions', 'dumps', 'sessions', 'learnings', 'expenses', 'skills', 'days'];
    for (const table of tables) data[table] = await (db as any)[table].toArray();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `personal-os-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click(); URL.revokeObjectURL(url);
  };

  const importData = async () => {
    const input = document.createElement('input'); input.type = 'file'; input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]; if (!file) return;
      const data = JSON.parse(await file.text());
      for (const [table, records] of Object.entries(data)) {
        if ((db as any)[table]) { await (db as any)[table].clear(); await (db as any)[table].bulkAdd(records as any[]); }
      }
    };
    input.click();
  };

  const resetAll = async () => {
    if (!confirm('This will delete ALL data. Are you sure?')) return;
    const tables = ['tasks', 'feedback', 'workouts', 'rules', 'decisions', 'dumps', 'sessions', 'learnings', 'expenses', 'skills', 'days'];
    for (const table of tables) await (db as any)[table].clear();
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <h2 className="text-xl font-bold">Settings</h2>

      {/* Theme */}
      <Card className="flex flex-col gap-4">
        <p className="text-sm font-semibold">Theme</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {themes.map((t) => (
            <motion.button
              key={t.id}
              whileTap={{ scale: 0.96 }}
              onClick={() => setTheme(t.id)}
              className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl cursor-pointer transition-all duration-200 border ${
                theme === t.id
                  ? 'border-[var(--primary)]/30 shadow-md shadow-[var(--primary-glow)] bg-[var(--primary)]/5'
                  : 'border-[var(--surface-border)] hover:border-[var(--primary)]/15'
              }`}
            >
              {/* Theme preview */}
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden border border-[var(--surface-border)]" style={{ background: t.bg }}>
                <div className="m-1.5 h-2 rounded-sm" style={{ background: t.accent, width: '60%' }} />
                <div className="m-1.5 mt-1 rounded-sm" style={{ background: t.surface, height: '40%' }} />
              </div>
              <span className={`text-xs font-medium ${theme === t.id ? 'text-[var(--primary)]' : 'text-[var(--muted)]'}`}>{t.name}</span>
            </motion.button>
          ))}
        </div>
      </Card>

      {/* Modules */}
      <Card className="flex flex-col gap-2">
        <p className="text-sm font-semibold mb-1">Modules</p>
        {moduleRegistry.map((mod) => (
          <div key={mod.id} className="flex items-center justify-between py-2.5 border-b border-[var(--surface-border)] last:border-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[var(--primary)]/8 flex items-center justify-center">
                <Icon name={mod.icon} size={16} className="text-[var(--primary)]" />
              </div>
              <span className="text-sm font-medium">{mod.name}</span>
            </div>
            <button
              onClick={() => toggleModule(mod.id)}
              className={`w-11 h-6 rounded-full flex items-center px-0.5 cursor-pointer transition-all duration-200 ${
                enabledModules[mod.id]
                  ? 'bg-[var(--primary)] shadow-sm shadow-[var(--primary-glow)]'
                  : 'bg-[var(--muted)]/20'
              }`}
            >
              <motion.div
                animate={{ x: enabledModules[mod.id] ? 20 : 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="w-5 h-5 rounded-full bg-white shadow-sm"
              />
            </button>
          </div>
        ))}
      </Card>

      {/* Data */}
      <Card className="flex flex-col gap-4">
        <p className="text-sm font-semibold">Data</p>
        <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
          <Button size="sm" variant="secondary" onClick={exportData} className="flex items-center gap-2">
            <Download size={14} /> Export JSON
          </Button>
          <Button size="sm" variant="secondary" onClick={importData} className="flex items-center gap-2">
            <Upload size={14} /> Import JSON
          </Button>
          <Button size="sm" variant="danger" onClick={resetAll} className="flex items-center gap-2">
            <Trash2 size={14} /> Reset All Data
          </Button>
        </div>
      </Card>
    </div>
  );
}
