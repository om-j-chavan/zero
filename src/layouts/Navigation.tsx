import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../store/appStore';
import { moduleRegistry, getNavModules } from '../core/moduleRegistry';
import { Home, MoreHorizontal, X, Settings } from 'lucide-react';
import Icon from '../components/Icon';

export default function Navigation() {
  const { currentModule, setCurrentModule, enabledModules } = useAppStore();
  const [moreOpen, setMoreOpen] = useState(false);

  const allEnabled = moduleRegistry.filter((m) => enabledModules[m.id]);
  const navModules = getNavModules().filter((m) => enabledModules[m.id]);

  const mobileItems = [
    { id: 'dashboard', name: 'Home', icon: 'Home' },
    ...navModules.slice(0, 3).map((m) => ({ id: m.id, name: m.name, icon: m.icon })),
  ];

  const moreModules = allEnabled.filter(
    (m) => !mobileItems.some((nav) => nav.id === m.id)
  );

  const sidebarItems = [
    { id: 'dashboard', name: 'Home', icon: 'Home' },
    ...allEnabled.map((m) => ({ id: m.id, name: m.name, icon: m.icon })),
  ];

  const handleNav = (id: string) => {
    setCurrentModule(id);
    setMoreOpen(false);
  };

  return (
    <>
      {/* ===== MOBILE BOTTOM NAV ===== */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass border-t border-[var(--surface-border)] pb-[env(safe-area-inset-bottom)]">
        <div className="flex justify-around items-center h-16 px-2">
          {mobileItems.map((item) => {
            const active = currentModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className="flex flex-col items-center gap-0.5 py-1.5 px-3 cursor-pointer relative min-w-0 group"
              >
                <div className={`relative p-1.5 rounded-xl transition-all duration-200 ${active ? 'bg-[var(--primary)]/10' : ''}`}>
                  {item.id === 'dashboard' ? (
                    <Home size={20} className={`transition-colors ${active ? 'text-[var(--primary)]' : 'text-[var(--muted)] group-hover:text-[var(--text-secondary)]'}`} />
                  ) : (
                    <Icon name={item.icon} size={20} className={`transition-colors ${active ? 'text-[var(--primary)]' : 'text-[var(--muted)] group-hover:text-[var(--text-secondary)]'}`} />
                  )}
                </div>
                <span className={`text-[10px] font-medium truncate max-w-[52px] transition-colors ${active ? 'text-[var(--primary)]' : 'text-[var(--muted)]'}`}>
                  {item.name}
                </span>
              </button>
            );
          })}

          {moreModules.length > 0 && (
            <button
              onClick={() => setMoreOpen(!moreOpen)}
              className="flex flex-col items-center gap-0.5 py-1.5 px-3 cursor-pointer group"
            >
              <div className={`p-1.5 rounded-xl transition-all duration-200 ${moreOpen ? 'bg-[var(--primary)]/10' : ''}`}>
                <MoreHorizontal size={20} className={`transition-colors ${moreOpen ? 'text-[var(--primary)]' : 'text-[var(--muted)] group-hover:text-[var(--text-secondary)]'}`} />
              </div>
              <span className={`text-[10px] font-medium ${moreOpen ? 'text-[var(--primary)]' : 'text-[var(--muted)]'}`}>More</span>
            </button>
          )}
        </div>
      </nav>

      {/* ===== MOBILE "MORE" SHEET ===== */}
      <AnimatePresence>
        {moreOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-[55]"
              onClick={() => setMoreOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="lg:hidden fixed bottom-16 left-0 right-0 bg-[var(--surface)] border-t border-[var(--surface-border)] rounded-t-3xl z-[56] p-5 pb-3 max-h-[55vh] overflow-y-auto shadow-2xl"
            >
              <div className="flex justify-center mb-3">
                <div className="w-10 h-1 rounded-full bg-[var(--muted)]/25" />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {moreModules.map((mod) => (
                  <button
                    key={mod.id}
                    onClick={() => handleNav(mod.id)}
                    className={`flex flex-col items-center gap-2 p-3.5 rounded-2xl cursor-pointer transition-all duration-200 ${
                      currentModule === mod.id
                        ? 'bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20'
                        : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] border border-transparent'
                    }`}
                  >
                    <Icon name={mod.icon} size={22} />
                    <span className="text-[11px] font-medium leading-tight text-center">{mod.name}</span>
                  </button>
                ))}
                <button
                  onClick={() => { handleNav('settings'); }}
                  className={`flex flex-col items-center gap-2 p-3.5 rounded-2xl cursor-pointer transition-all duration-200 ${
                    currentModule === 'settings'
                      ? 'bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20'
                      : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] border border-transparent'
                  }`}
                >
                  <Settings size={22} />
                  <span className="text-[11px] font-medium leading-tight text-center">Settings</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ===== DESKTOP SIDEBAR ===== */}
      <nav className="hidden lg:flex flex-col w-56 bg-[var(--bg-secondary)] border-r border-[var(--surface-border)] fixed left-0 top-0 bottom-0 z-40 overflow-y-auto">
        {/* Logo */}
        <div className="px-5 pt-6 pb-4">
          <button onClick={() => handleNav('dashboard')} className="flex items-center gap-2.5 cursor-pointer group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--gradient-start)] to-[var(--gradient-end)] flex items-center justify-center shadow-md shadow-[var(--primary-glow)]">
              <span className="text-white text-xs font-bold">OS</span>
            </div>
            <span className="text-sm font-bold text-[var(--text)] group-hover:text-gradient transition-colors">Personal OS</span>
          </button>
        </div>

        {/* Nav items */}
        <div className="flex-1 px-3 py-2 flex flex-col gap-0.5">
          {sidebarItems.map((item) => {
            const active = currentModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium cursor-pointer transition-all duration-200 group ${
                  active
                    ? 'text-[var(--primary)]'
                    : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                {active && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-[var(--primary)]/8 border border-[var(--primary)]/15 rounded-xl"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10">
                  {item.id === 'dashboard' ? <Home size={18} /> : <Icon name={item.icon} size={18} />}
                </span>
                <span className="relative z-10">{item.name}</span>
              </button>
            );
          })}
        </div>

        {/* Settings at bottom */}
        <div className="px-3 pb-4 pt-2 border-t border-[var(--surface-border)]">
          <button
            onClick={() => handleNav('settings')}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium cursor-pointer transition-all duration-200 w-full ${
              currentModule === 'settings'
                ? 'text-[var(--primary)] bg-[var(--primary)]/8'
                : 'text-[var(--muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'
            }`}
          >
            <Settings size={18} />
            Settings
          </button>
        </div>
      </nav>
    </>
  );
}
