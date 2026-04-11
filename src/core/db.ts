import Dexie, { type Table } from 'dexie';

export interface Task {
  id?: number;
  title: string;
  category: string;
  energyLevel: 'low' | 'medium' | 'high';
  timeMinutes: number;
  completed: boolean;
  feedbackScore: number;
  lastUsed: number | null;
  timestamp: number;
}

export interface Feedback {
  id?: number;
  taskId: number;
  rating: number;
  timestamp: number;
}

export interface Workout {
  id?: number;
  exercise: string;
  sets: number;
  reps: number;
  weight: number;
  painFlag: boolean;
  notes: string;
  timestamp: number;
}

export interface Rule {
  id?: number;
  type: string;
  key: string;
  value: string;
  timestamp: number;
}

export interface Decision {
  id?: number;
  problem: string;
  options: string[];
  chosen: string | null;
  timedOut: boolean;
  timestamp: number;
}

export interface Dump {
  id?: number;
  raw: string;
  category: 'task' | 'idea' | 'reminder' | 'other';
  processed: boolean;
  timestamp: number;
}

export interface Session {
  id?: number;
  type: string;
  duration: number;
  completed: boolean;
  timestamp: number;
}

export interface Learning {
  id?: number;
  topic: string;
  content: string;
  applicationField: string;
  deadline: number | null;
  completed: boolean;
  timestamp: number;
}

export interface LearnTrack {
  id?: number;
  name: string;
  color: string;
  icon: string;
  targetMinutesPerWeek: number;
  createdAt: number;
}

export interface StudySession {
  id?: number;
  trackId: number;
  durationMinutes: number;
  notes: string;
  date: string; // YYYY-MM-DD
  timestamp: number;
}

export interface Milestone {
  id?: number;
  trackId: number;
  title: string;
  completed: boolean;
  targetDate: string | null; // YYYY-MM-DD
  completedAt: number | null;
  timestamp: number;
}

export interface Expense {
  id?: number;
  amount: number;
  currency: string;
  description: string;
  category: string;
  timestamp: number;
}

export interface Skill {
  id?: number;
  name: string;
  parentId: number | null;
  progress: number;
  timestamp: number;
}

export interface DayLog {
  id?: number;
  date: string;
  rating: number;
  activities: string[];
  notes: string;
  timestamp: number;
}

class PersonalOSDB extends Dexie {
  tasks!: Table<Task>;
  feedback!: Table<Feedback>;
  workouts!: Table<Workout>;
  rules!: Table<Rule>;
  decisions!: Table<Decision>;
  dumps!: Table<Dump>;
  sessions!: Table<Session>;
  learnings!: Table<Learning>;
  expenses!: Table<Expense>;
  skills!: Table<Skill>;
  days!: Table<DayLog>;
  learnTracks!: Table<LearnTrack>;
  studySessions!: Table<StudySession>;
  milestones!: Table<Milestone>;

  constructor() {
    super('PersonalOS');
    this.version(1).stores({
      tasks: '++id, category, energyLevel, timestamp',
      feedback: '++id, taskId, timestamp',
      workouts: '++id, exercise, timestamp',
      rules: '++id, type, key, timestamp',
      decisions: '++id, timestamp',
      dumps: '++id, category, timestamp',
      sessions: '++id, type, timestamp',
      learnings: '++id, topic, timestamp',
      expenses: '++id, category, timestamp',
      skills: '++id, parentId, timestamp',
      days: '++id, date, timestamp',
    });
    this.version(2).stores({
      tasks: '++id, category, energyLevel, timestamp',
      feedback: '++id, taskId, timestamp',
      workouts: '++id, exercise, timestamp',
      rules: '++id, type, key, timestamp',
      decisions: '++id, timestamp',
      dumps: '++id, category, timestamp',
      sessions: '++id, type, timestamp',
      learnings: '++id, topic, timestamp',
      expenses: '++id, category, timestamp',
      skills: '++id, parentId, timestamp',
      days: '++id, date, timestamp',
      learnTracks: '++id, createdAt',
      studySessions: '++id, trackId, date, timestamp',
      milestones: '++id, trackId, completed, timestamp',
    });
  }
}

export const db = new PersonalOSDB();
