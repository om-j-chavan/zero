import { Settings, ChevronLeft } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { getModule } from '../core/moduleRegistry';
import Icon from '../components/Icon';

export default function Header() {
  const { currentModule, setCurrentModule } = useAppStore();

  const mod = getModule(currentModule);
  const isHome = currentModule === 'dashboard';
  const isSettings = currentModule === 'settings';
  const title = isHome ? 'Personal OS' : isSettings ? 'Settings' : mod?.name ?? 'Personal OS';
  const showBack = !isHome;

  return (
    <header className="lg:hidden sticky top-0 z-40 glass border-b border-[var(--surface-border)]">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2 min-w-0">
          {showBack && (
            <button
              onClick={() => setCurrentModule('dashboard')}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] cursor-pointer transition-colors shrink-0"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <div className="flex items-center gap-2.5 min-w-0">
            {isHome && (
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[var(--gradient-start)] to-[var(--gradient-end)] flex items-center justify-center shrink-0">
                <span className="text-white text-[10px] font-bold">OS</span>
              </div>
            )}
            {!isHome && mod && (
              <div className="w-7 h-7 rounded-lg bg-[var(--primary)]/10 flex items-center justify-center shrink-0">
                <Icon name={mod.icon} size={14} className="text-[var(--primary)]" />
              </div>
            )}
            <h1 className="text-base font-semibold truncate">{title}</h1>
          </div>
        </div>
        {!isSettings && (
          <button
            onClick={() => setCurrentModule('settings')}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] cursor-pointer transition-colors shrink-0"
          >
            <Settings size={18} />
          </button>
        )}
      </div>
    </header>
  );
}
