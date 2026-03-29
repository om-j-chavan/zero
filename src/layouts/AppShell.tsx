import { Suspense } from 'react';
import Header from './Header';
import Navigation from './Navigation';
import PageTransition from '../components/PageTransition';
import { useAppStore } from '../store/appStore';
import { moduleRegistry } from '../core/moduleRegistry';
import Dashboard from '../modules/Dashboard';
import Settings from '../modules/settings/Settings';

function LoadingFallback() {
  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--primary)', borderTopColor: 'transparent' }} />
    </div>
  );
}

export default function AppShell() {
  const { currentModule, enabledModules } = useAppStore();

  const renderModule = () => {
    if (currentModule === 'dashboard') return <Dashboard />;
    if (currentModule === 'settings') return <Settings />;

    const mod = moduleRegistry.find((m) => m.id === currentModule);
    if (!mod || !enabledModules[mod.id]) return <Dashboard />;

    const Component = mod.component;
    return (
      <Suspense fallback={<LoadingFallback />}>
        <Component />
      </Suspense>
    );
  };

  return (
    <div style={{ minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <Navigation />
      <div id="app-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header />
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
          <div id="page-container" style={{ flex: 1, width: '100%', maxWidth: '56rem', marginLeft: 'auto', marginRight: 'auto' }}>
            <PageTransition id={currentModule}>
              {renderModule()}
            </PageTransition>
          </div>
        </main>
      </div>

      <style>{`
        @media (min-width: 1024px) {
          #app-content { margin-left: 14rem; }
          #page-container { padding: 2rem; }
        }
        @media (max-width: 1023px) {
          #page-container { padding: 1.25rem 1rem 6rem; }
        }
        @media (min-width: 640px) and (max-width: 1023px) {
          #page-container { padding: 1.5rem 1.5rem 6rem; }
        }
      `}</style>
    </div>
  );
}
