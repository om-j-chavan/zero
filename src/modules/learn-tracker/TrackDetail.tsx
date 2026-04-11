import { useState } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import { db, type LearnTrack, type StudySession, type Milestone } from '../../core/db';
import {
  ArrowLeft, Plus, Clock, Flame, Target, Trophy, Check,
  Trash2, Play, Calendar, TrendingUp,
} from 'lucide-react';

interface Props {
  track: LearnTrack;
  sessions: StudySession[];
  milestones: Milestone[];
  onBack: () => void;
  onReload: () => void;
}

function getToday() {
  return new Date().toISOString().split('T')[0];
}

function getWeekStart() {
  const d = new Date();
  d.setDate(d.getDate() - d.getDay());
  d.setHours(0, 0, 0, 0);
  return d.toISOString().split('T')[0];
}

function getStreak(sessions: StudySession[]): number {
  if (sessions.length === 0) return 0;
  const uniqueDates = [...new Set(sessions.map(s => s.date))].sort().reverse();
  const today = getToday();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  if (uniqueDates[0] !== today && uniqueDates[0] !== yesterday) return 0;
  let streak = 1;
  for (let i = 1; i < uniqueDates.length; i++) {
    const prev = new Date(uniqueDates[i - 1]);
    const curr = new Date(uniqueDates[i]);
    if ((prev.getTime() - curr.getTime()) / 86400000 === 1) streak++;
    else break;
  }
  return streak;
}

function getLast7Days(): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export default function TrackDetail({ track, sessions, milestones, onBack, onReload }: Props) {
  const [showLogSession, setShowLogSession] = useState(false);
  const [showAddMilestone, setShowAddMilestone] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [logForm, setLogForm] = useState({ duration: '30', notes: '' });
  const [milestoneForm, setMilestoneForm] = useState({ title: '', targetDate: '' });
  const [tab, setTab] = useState<'overview' | 'sessions' | 'milestones'>('overview');

  const totalMinutes = sessions.reduce((s, x) => s + x.durationMinutes, 0);
  const weekStart = getWeekStart();
  const weekMinutes = sessions.filter(s => s.date >= weekStart).reduce((s, x) => s + x.durationMinutes, 0);
  const todayMinutes = sessions.filter(s => s.date === getToday()).reduce((s, x) => s + x.durationMinutes, 0);
  const streak = getStreak(sessions);
  const weekProgress = Math.min(100, Math.round((weekMinutes / track.targetMinutesPerWeek) * 100));
  const completedMilestones = milestones.filter(m => m.completed).length;

  // Last 7 days activity chart
  const last7 = getLast7Days();
  const dailyMinutes = last7.map(day => sessions.filter(s => s.date === day).reduce((s, x) => s + x.durationMinutes, 0));
  const maxDaily = Math.max(...dailyMinutes, 1);

  const addSession = async () => {
    await db.studySessions.add({
      trackId: track.id!,
      durationMinutes: parseInt(logForm.duration) || 30,
      notes: logForm.notes,
      date: getToday(),
      timestamp: Date.now(),
    });
    setLogForm({ duration: '30', notes: '' });
    setShowLogSession(false);
    onReload();
  };

  const addMilestone = async () => {
    if (!milestoneForm.title.trim()) return;
    await db.milestones.add({
      trackId: track.id!,
      title: milestoneForm.title.trim(),
      completed: false,
      targetDate: milestoneForm.targetDate || null,
      completedAt: null,
      timestamp: Date.now(),
    });
    setMilestoneForm({ title: '', targetDate: '' });
    setShowAddMilestone(false);
    onReload();
  };

  const toggleMilestone = async (id: number, current: boolean) => {
    await db.milestones.update(id, {
      completed: !current,
      completedAt: !current ? Date.now() : null,
    });
    onReload();
  };

  const deleteMilestone = async (id: number) => {
    await db.milestones.delete(id);
    onReload();
  };

  const deleteSession = async (id: number) => {
    await db.studySessions.delete(id);
    onReload();
  };

  const deleteTrack = async () => {
    await Promise.all([
      db.learnTracks.delete(track.id!),
      db.studySessions.where('trackId').equals(track.id!).delete(),
      db.milestones.where('trackId').equals(track.id!).delete(),
    ]);
    onBack();
  };

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onBack}
            className="w-9 h-9 rounded-xl flex items-center justify-center bg-[var(--surface)] border border-[var(--surface-border)] cursor-pointer hover:border-[var(--primary)]/20 transition-colors"
          >
            <ArrowLeft size={16} />
          </motion.button>
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
              style={{ backgroundColor: track.color + '20', color: track.color }}
            >
              {track.name.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold">{track.name}</h2>
              <p className="text-[10px] text-[var(--muted)]">Goal: {Math.round(track.targetMinutesPerWeek / 60)}h {track.targetMinutesPerWeek % 60}m / week</p>
            </div>
          </div>
        </div>
        <Button size="sm" onClick={() => setShowLogSession(true)} className="flex items-center gap-1.5">
          <Play size={13} /> Log
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <Card className="!p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1" style={{ color: track.color }}>
            <Clock size={14} />
          </div>
          <p className="text-base font-bold">{totalMinutes >= 60 ? `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m` : `${totalMinutes}m`}</p>
          <p className="text-[10px] text-[var(--muted)] uppercase">Total</p>
        </Card>
        <Card className="!p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1 text-[var(--warning)]">
            <Flame size={14} />
          </div>
          <p className="text-base font-bold">{streak} day{streak !== 1 ? 's' : ''}</p>
          <p className="text-[10px] text-[var(--muted)] uppercase">Streak</p>
        </Card>
        <Card className="!p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1 text-[var(--success)]">
            <TrendingUp size={14} />
          </div>
          <p className="text-base font-bold">{weekProgress}%</p>
          <p className="text-[10px] text-[var(--muted)] uppercase">Week Goal</p>
        </Card>
        <Card className="!p-3 text-center">
          <div className="flex items-center justify-center gap-1 mb-1 text-[var(--primary)]">
            <Target size={14} />
          </div>
          <p className="text-base font-bold">{completedMilestones}/{milestones.length}</p>
          <p className="text-[10px] text-[var(--muted)] uppercase">Milestones</p>
        </Card>
      </div>

      {/* 7-Day Activity Chart */}
      <Card>
        <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-3">Last 7 Days</p>
        <div className="flex items-end gap-1.5 h-20">
          {last7.map((day, i) => {
            const mins = dailyMinutes[i];
            const height = Math.max(4, (mins / maxDaily) * 100);
            const isToday = day === getToday();
            return (
              <div key={day} className="flex-1 flex flex-col items-center gap-1">
                <motion.div
                  className="w-full rounded-md min-h-[4px]"
                  style={{
                    backgroundColor: mins > 0 ? track.color : 'var(--bg-secondary)',
                    opacity: isToday ? 1 : 0.7,
                  }}
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                />
                <span className={`text-[9px] ${isToday ? 'text-[var(--text)] font-bold' : 'text-[var(--muted)]'}`}>
                  {new Date(day).toLocaleDateString('en', { weekday: 'narrow' })}
                </span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-[var(--bg-secondary)] rounded-xl">
        {(['overview', 'sessions', 'milestones'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium cursor-pointer transition-all capitalize ${
              tab === t ? 'bg-[var(--surface)] text-[var(--text)] shadow-sm' : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="flex flex-col gap-3">
          {/* Weekly progress */}
          <Card>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium">Weekly Progress</p>
              <p className="text-xs text-[var(--muted)]">{weekMinutes}m / {track.targetMinutesPerWeek}m</p>
            </div>
            <div className="h-3 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: track.color }}
                initial={{ width: 0 }}
                animate={{ width: `${weekProgress}%` }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </Card>

          {/* Recent milestones */}
          {milestones.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">Milestones</p>
                <button
                  onClick={() => setShowAddMilestone(true)}
                  className="text-[10px] font-medium cursor-pointer transition-colors hover:text-[var(--text)]"
                  style={{ color: track.color }}
                >
                  + Add
                </button>
              </div>
              <div className="flex flex-col gap-2">
                {milestones.slice(0, 5).map(m => (
                  <div key={m.id} className="flex items-center gap-2.5">
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => toggleMilestone(m.id!, m.completed)}
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 cursor-pointer transition-all border ${
                        m.completed
                          ? 'border-[var(--success)]/30 bg-[var(--success)]/10 text-[var(--success)]'
                          : 'border-[var(--surface-border)] bg-[var(--bg-secondary)] text-transparent hover:border-[var(--primary)]/20'
                      }`}
                    >
                      <Check size={10} />
                    </motion.button>
                    <span className={`text-xs flex-1 ${m.completed ? 'line-through text-[var(--muted)]' : ''}`}>{m.title}</span>
                    {m.targetDate && !m.completed && (
                      <span className="text-[9px] text-[var(--warning)]">
                        {new Date(m.targetDate).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Today's study */}
          <Card>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)] mb-2">Today</p>
            {todayMinutes > 0 ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: track.color + '20', color: track.color }}>
                  <Clock size={14} />
                </div>
                <div>
                  <p className="text-sm font-semibold">{todayMinutes} minutes studied</p>
                  <p className="text-[10px] text-[var(--muted)]">{sessions.filter(s => s.date === getToday()).length} session(s)</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--muted)]">No sessions yet today — time to study!</p>
            )}
          </Card>

          {/* Delete track */}
          <Button variant="danger" size="sm" onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-1.5 self-start mt-2">
            <Trash2 size={12} /> Delete Track
          </Button>
        </div>
      )}

      {tab === 'sessions' && (
        <div className="flex flex-col gap-2.5">
          {sessions.length === 0 ? (
            <Card className="text-center py-8">
              <p className="text-sm text-[var(--muted)]">No sessions logged yet</p>
            </Card>
          ) : (
            sessions.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                <Card className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: track.color + '15', color: track.color }}>
                      <Clock size={14} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{s.durationMinutes}m</p>
                      {s.notes && <p className="text-[10px] text-[var(--muted)] truncate">{s.notes}</p>}
                      <p className="text-[9px] text-[var(--muted)]">
                        {new Date(s.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => deleteSession(s.id!)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 cursor-pointer transition-colors shrink-0"
                  >
                    <Trash2 size={12} />
                  </motion.button>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      )}

      {tab === 'milestones' && (
        <div className="flex flex-col gap-2.5">
          <Button size="sm" variant="secondary" onClick={() => setShowAddMilestone(true)} className="flex items-center gap-1.5 self-start">
            <Plus size={13} /> Add Milestone
          </Button>
          {milestones.length === 0 ? (
            <Card className="text-center py-8">
              <p className="text-sm text-[var(--muted)]">No milestones set</p>
              <p className="text-[10px] text-[var(--muted)] mt-1">Set goals to track your progress</p>
            </Card>
          ) : (
            milestones.map((m, i) => (
              <motion.div key={m.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                <Card className={`flex items-center gap-3 ${m.completed ? 'opacity-60' : ''}`}>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => toggleMilestone(m.id!, m.completed)}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 cursor-pointer transition-all border ${
                      m.completed
                        ? 'bg-[var(--success)]/10 text-[var(--success)] border-[var(--success)]/20'
                        : 'bg-[var(--bg-secondary)] text-[var(--muted)] border-[var(--surface-border)] hover:border-[var(--primary)]/20'
                    }`}
                  >
                    <Check size={14} />
                  </motion.button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${m.completed ? 'line-through' : ''}`}>{m.title}</p>
                    <div className="flex gap-2 mt-0.5">
                      {m.targetDate && (
                        <span className="text-[9px] text-[var(--warning)] flex items-center gap-0.5">
                          <Calendar size={8} /> {new Date(m.targetDate).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      )}
                      {m.completed && m.completedAt && (
                        <span className="text-[9px] text-[var(--success)]">
                          Done {new Date(m.completedAt).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                  </div>
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => deleteMilestone(m.id!)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[var(--muted)] hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 cursor-pointer transition-colors shrink-0"
                  >
                    <Trash2 size={12} />
                  </motion.button>
                </Card>
              </motion.div>
            ))
          )}
        </div>
      )}

      {/* Log Session Modal */}
      <Modal open={showLogSession} onClose={() => setShowLogSession(false)} title="Log Session">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Duration</label>
            <div className="flex gap-2 flex-wrap">
              {['15', '30', '45', '60', '90', '120'].map(d => (
                <button
                  key={d}
                  onClick={() => setLogForm({ ...logForm, duration: d })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all border ${
                    logForm.duration === d
                      ? 'border-[var(--primary)]/30 text-[var(--primary)]'
                      : 'bg-[var(--bg-secondary)] text-[var(--muted)] border-[var(--surface-border)]'
                  }`}
                  style={logForm.duration === d ? { backgroundColor: track.color + '15', color: track.color, borderColor: track.color + '40' } : {}}
                >
                  {parseInt(d) >= 60 ? `${parseInt(d) / 60}h` : `${d}m`}
                </button>
              ))}
            </div>
            <Input
              className="mt-2"
              type="number"
              value={logForm.duration}
              onChange={e => setLogForm({ ...logForm, duration: e.target.value })}
              placeholder="Custom minutes"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Notes</label>
            <textarea
              value={logForm.notes}
              onChange={e => setLogForm({ ...logForm, notes: e.target.value })}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-3 text-sm outline-none resize-none h-16 focus:border-[var(--primary)]/50 transition-all placeholder:text-[var(--muted)]/50"
              placeholder="What did you cover?"
            />
          </div>
          <Button variant="gradient" onClick={addSession}>Log Session</Button>
        </div>
      </Modal>

      {/* Add Milestone Modal */}
      <Modal open={showAddMilestone} onClose={() => setShowAddMilestone(false)} title="Add Milestone">
        <div className="flex flex-col gap-4">
          <Input
            label="Goal"
            value={milestoneForm.title}
            onChange={e => setMilestoneForm({ ...milestoneForm, title: e.target.value })}
            placeholder="e.g. Complete Module 3, Pass B1 exam..."
          />
          <Input
            label="Target Date (optional)"
            type="date"
            value={milestoneForm.targetDate}
            onChange={e => setMilestoneForm({ ...milestoneForm, targetDate: e.target.value })}
          />
          <Button variant="gradient" onClick={addMilestone} disabled={!milestoneForm.title.trim()}>Add Milestone</Button>
        </div>
      </Modal>

      {/* Delete Confirm Modal */}
      <Modal open={showDeleteConfirm} onClose={() => setShowDeleteConfirm(false)} title="Delete Track?">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-[var(--muted)]">
            This will permanently delete <strong className="text-[var(--text)]">{track.name}</strong> and all its sessions and milestones.
          </p>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setShowDeleteConfirm(false)} className="flex-1">Cancel</Button>
            <Button variant="danger" onClick={deleteTrack} className="flex-1">Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
