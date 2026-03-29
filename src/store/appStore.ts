import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AppState {
  enabledModules: Record<string, boolean>;
  currentModule: string;
  userPreferences: {
    energyLevel: 'low' | 'medium' | 'high';
    availableMinutes: number;
    preferredCategory: string;
  };
  toggleModule: (id: string) => void;
  setCurrentModule: (id: string) => void;
  setUserPreferences: (prefs: Partial<AppState['userPreferences']>) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      enabledModules: {
        'action-engine': true,
        'overthinking-breaker': true,
        'workout-tracker': true,
        'mental-dump': true,
        'focus-timer': true,
        'reality-dashboard': true,
        'learn-tracker': true,
        'expense-analyzer': true,
        'skill-builder': true,
        'day-optimizer': true,
      },
      currentModule: 'dashboard',
      userPreferences: {
        energyLevel: 'medium',
        availableMinutes: 30,
        preferredCategory: '',
      },
      toggleModule: (id) =>
        set((state) => ({
          enabledModules: {
            ...state.enabledModules,
            [id]: !state.enabledModules[id],
          },
        })),
      setCurrentModule: (id) => set({ currentModule: id }),
      setUserPreferences: (prefs) =>
        set((state) => ({
          userPreferences: { ...state.userPreferences, ...prefs },
        })),
    }),
    { name: 'personal-os-app' }
  )
);
