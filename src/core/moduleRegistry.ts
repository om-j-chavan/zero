import { lazy, type ComponentType } from 'react';

export interface ModuleDefinition {
  id: string;
  name: string;
  icon: string;
  description: string;
  component: React.LazyExoticComponent<ComponentType>;
  navOrder?: number;
}

export const moduleRegistry: ModuleDefinition[] = [
  {
    id: 'action-engine',
    name: 'Action Engine',
    icon: 'Zap',
    description: 'Get smart task suggestions',
    component: lazy(() => import('../modules/action-engine/ActionEngine')),
    navOrder: 1,
  },
  {
    id: 'overthinking-breaker',
    name: 'Decide Now',
    icon: 'Brain',
    description: 'Break decision paralysis',
    component: lazy(() => import('../modules/overthinking-breaker/OverthinkingBreaker')),
    navOrder: 2,
  },
  {
    id: 'workout-tracker',
    name: 'Workout',
    icon: 'Dumbbell',
    description: 'Log your workouts',
    component: lazy(() => import('../modules/workout-tracker/WorkoutTracker')),
    navOrder: 3,
  },
  {
    id: 'mental-dump',
    name: 'Brain Dump',
    icon: 'PenLine',
    description: 'Dump and categorize thoughts',
    component: lazy(() => import('../modules/mental-dump/MentalDump')),
  },
  {
    id: 'focus-timer',
    name: 'Focus',
    icon: 'Timer',
    description: 'Deep focus sessions',
    component: lazy(() => import('../modules/focus-timer/FocusTimer')),
    navOrder: 4,
  },
  {
    id: 'reality-dashboard',
    name: 'Reality',
    icon: 'BarChart3',
    description: 'Weekly data overview',
    component: lazy(() => import('../modules/reality-dashboard/RealityDashboard')),
  },
  {
    id: 'learn-tracker',
    name: 'Learn',
    icon: 'GraduationCap',
    description: 'Track parallel learning paths',
    component: lazy(() => import('../modules/learn-tracker/LearnTracker')),
    navOrder: 5,
  },
  {
    id: 'expense-analyzer',
    name: 'Expenses',
    icon: 'IndianRupee',
    description: 'Track and analyze expenses',
    component: lazy(() => import('../modules/expense-analyzer/ExpenseAnalyzer')),
  },
  {
    id: 'skill-builder',
    name: 'Skills',
    icon: 'Target',
    description: 'Build skills progressively',
    component: lazy(() => import('../modules/skill-builder/SkillBuilder')),
  },
  {
    id: 'day-optimizer',
    name: 'Day Score',
    icon: 'CalendarCheck',
    description: 'Rate and optimize your days',
    component: lazy(() => import('../modules/day-optimizer/DayOptimizer')),
  },
];

export function getModule(id: string) {
  return moduleRegistry.find((m) => m.id === id);
}

export function getNavModules() {
  return moduleRegistry
    .filter((m) => m.navOrder != null)
    .sort((a, b) => (a.navOrder ?? 99) - (b.navOrder ?? 99));
}
