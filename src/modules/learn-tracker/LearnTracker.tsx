import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import { db, type LearnTrack, type StudySession, type Milestone } from '../../core/db';
import {
  Plus, BookOpen, Clock, Flame, Target, Trophy,
  ArrowLeft, Play, Check, ChevronRight, Trash2, GraduationCap,
} from 'lucide-react';
import TrackDetail from './TrackDetail';

const TRACK_COLORS = [
  '#06b6d4', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444',
  '#ec4899', '#3b82f6', '#14b8a6',
];

const TRACK_ICONS = ['BookOpen', 'Code', 'Globe', 'Palette', 'Music', 'Cpu', 'PenTool', 'Briefcase'];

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
    const diff = (prev.getTime() - curr.getTime()) / 86400000;
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

export default function LearnTracker() {
  const [tracks, setTracks] = useState<LearnTrack[]>([]);
  const [allSessions, setAllSessions] = useState<StudySession[]>([]);
  const [allMilestones, setAllMilestones] = useState<Milestone[]>([]);
  const [selectedTrackId, setSelectedTrackId] = useState<number | null>(null);
  const [showAddTrack, setShowAddTrack] = useState(false);
  const [showQuickLog, setShowQuickLog] = useState(false);
  const [trackForm, setTrackForm] = useState({ name: '', targetMinutesPerWeek: '300', colorIdx: 0, iconIdx: 0 });
  const [logForm, setLogForm] = useState({ trackId: 0, duration: '30', notes: '' });

  const load = async () => {
    const [t, s, m] = await Promise.all([
      db.learnTracks.orderBy('createdAt').toArray(),
      db.studySessions.orderBy('timestamp').reverse().toArray(),
      db.milestones.orderBy('timestamp').toArray(),
    ]);
    setTracks(t);
    setAllSessions(s);
    setAllMilestones(m);
  };

  useEffect(() => { load(); }, []);

  const addTrack = async () => {
    if (!trackForm.name.trim()) return;
    await db.learnTracks.add({
      name: trackForm.name.trim(),
      color: TRACK_COLORS[trackForm.colorIdx],
      icon: TRACK_ICONS[trackForm.iconIdx],
      targetMinutesPerWeek: parseInt(trackForm.targetMinutesPerWeek) || 300,
      createdAt: Date.now(),
    });
    setTrackForm({ name: '', targetMinutesPerWeek: '300', colorIdx: 0, iconIdx: 0 });
    setShowAddTrack(false);
    load();
  };

  const quickLog = async () => {
    if (!logForm.trackId || !logForm.duration) return;
    await db.studySessions.add({
      trackId: logForm.trackId,
      durationMinutes: parseInt(logForm.duration) || 30,
      notes: logForm.notes,
      date: getToday(),
      timestamp: Date.now(),
    });
    setLogForm({ trackId: 0, duration: '30', notes: '' });
    setShowQuickLog(false);
    load();
  };

  const deleteTrack = async (id: number) => {
    await Promise.all([
      db.learnTracks.delete(id),
      db.studySessions.where('trackId').equals(id).delete(),
      db.milestones.where('trackId').equals(id).delete(),
    ]);
    load();
  };

  const weekStart = getWeekStart();

  const trackStats = useMemo(() => {
    const map: Record<number, { totalMinutes: number; weekMinutes: number; streak: number; sessionsCount: number; milestonesTotal: number; milestonesDone: number }> = {};
    for (const t of tracks) {
      const tSessions = allSessions.filter(s => s.trackId === t.id);
      const weekSessions = tSessions.filter(s => s.date >= weekStart);
      const tMilestones = allMilestones.filter(m => m.trackId === t.id);
      map[t.id!] = {
        totalMinutes: tSessions.reduce((sum, s) => sum + s.durationMinutes, 0),
        weekMinutes: weekSessions.reduce((sum, s) => sum + s.durationMinutes, 0),
        streak: getStreak(tSessions),
        sessionsCount: tSessions.length,
        milestonesTotal: tMilestones.length,
        milestonesDone: tMilestones.filter(m => m.completed).length,
      };
    }
    return map;
  }, [tracks, allSessions, allMilestones, weekStart]);

  // Global stats
  const totalHours = Math.round(allSessions.reduce((s, x) => s + x.durationMinutes, 0) / 60);
  const weekMinutes = allSessions.filter(s => s.date >= weekStart).reduce((s, x) => s + x.durationMinutes, 0);
  const todaySessions = allSessions.filter(s => s.date === getToday());
  const todayMinutes = todaySessions.reduce((s, x) => s + x.durationMinutes, 0);

  const selectedTrack = tracks.find(t => t.id === selectedTrackId);

  if (selectedTrack) {
    return (
      <TrackDetail
        track={selectedTrack}
        sessions={allSessions.filter(s => s.trackId === selectedTrack.id)}
        milestones={allMilestones.filter(m => m.trackId === selectedTrack.id)}
        onBack={() => { setSelectedTrackId(null); load(); }}
        onReload={load}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <GraduationCap size={22} className="text-[var(--primary)]" /> Learn
          </h2>
          <p className="text-xs text-[var(--muted)] mt-0.5">Track parallel learning paths</p>
        </div>
        <div className="flex gap-2">
          {tracks.length > 0 && (
            <Button size="sm" variant="secondary" onClick={() => { setLogForm({ ...logForm, trackId: tracks[0]?.id || 0 }); setShowQuickLog(true); }} className="flex items-center gap-1.5">
              <Play size={13} /> Log
            </Button>
          )}
          <Button size="sm" onClick={() => setShowAddTrack(true)} className="flex items-center gap-1.5">
            <Plus size={14} /> Track
          </Button>
        </div>
      </div>

      {/* Global Stats */}
      {tracks.length > 0 && (
        <div className="grid grid-cols-3 gap-2.5">
          <Card className="!p-3 text-center">
            <p className="text-lg font-bold" style={{ color: 'var(--primary)' }}>{totalHours}h</p>
            <p className="text-[10px] text-[var(--muted)] uppercase tracking-wider">Total</p>
          </Card>
          <Card className="!p-3 text-center">
            <p className="text-lg font-bold" style={{ color: 'var(--success)' }}>{Math.floor(weekMinutes / 60)}h {weekMinutes % 60}m</p>
            <p className="text-[10px] text-[var(--muted)] uppercase tracking-wider">This Week</p>
          </Card>
          <Card className="!p-3 text-center">
            <p className="text-lg font-bold" style={{ color: 'var(--warning)' }}>{todayMinutes}m</p>
            <p className="text-[10px] text-[var(--muted)] uppercase tracking-wider">Today</p>
          </Card>
        </div>
      )}

      {/* Track Cards */}
      {tracks.length === 0 ? (
        <Card className="text-center py-12">
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[var(--primary)]/10 flex items-center justify-center">
              <BookOpen size={24} className="text-[var(--primary)]" />
            </div>
            <div>
              <p className="font-medium text-sm">No learning tracks yet</p>
              <p className="text-[var(--muted)] text-xs mt-0.5">Add tracks for things you're learning in parallel</p>
            </div>
            <Button size="sm" onClick={() => setShowAddTrack(true)} className="mt-2 flex items-center gap-1.5">
              <Plus size={14} /> Add First Track
            </Button>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {tracks.map((track, i) => {
            const stats = trackStats[track.id!];
            if (!stats) return null;
            const weekProgress = Math.min(100, Math.round((stats.weekMinutes / track.targetMinutesPerWeek) * 100));

            return (
              <motion.div
                key={track.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card
                  hoverable
                  className="cursor-pointer"
                  onClick={() => setSelectedTrackId(track.id!)}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: track.color + '20', color: track.color }}
                      >
                        {track.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{track.name}</h3>
                        <p className="text-[10px] text-[var(--muted)]">
                          {stats.totalMinutes >= 60 ? `${Math.floor(stats.totalMinutes / 60)}h ${stats.totalMinutes % 60}m` : `${stats.totalMinutes}m`} total
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {stats.streak > 0 && (
                        <div className="flex items-center gap-1 text-[var(--warning)]">
                          <Flame size={14} />
                          <span className="text-xs font-bold">{stats.streak}</span>
                        </div>
                      )}
                      <ChevronRight size={16} className="text-[var(--muted)]" />
                    </div>
                  </div>

                  {/* Weekly progress bar */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: track.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${weekProgress}%` }}
                        transition={{ duration: 0.6, delay: i * 0.05 + 0.2 }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-[var(--muted)] w-8 text-right">{weekProgress}%</span>
                  </div>

                  {/* Bottom stats row */}
                  <div className="flex gap-4 mt-2.5 text-[10px] text-[var(--muted)]">
                    <span className="flex items-center gap-1">
                      <Clock size={10} /> {stats.weekMinutes}m this week
                    </span>
                    {stats.milestonesTotal > 0 && (
                      <span className="flex items-center gap-1">
                        <Target size={10} /> {stats.milestonesDone}/{stats.milestonesTotal} milestones
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Trophy size={10} /> {stats.sessionsCount} sessions
                    </span>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add Track Modal */}
      <Modal open={showAddTrack} onClose={() => setShowAddTrack(false)} title="New Learning Track">
        <div className="flex flex-col gap-4">
          <Input
            label="Subject Name"
            value={trackForm.name}
            onChange={e => setTrackForm({ ...trackForm, name: e.target.value })}
            placeholder="e.g. Mendix, German, React..."
          />
          <Input
            label="Weekly Goal (minutes)"
            type="number"
            value={trackForm.targetMinutesPerWeek}
            onChange={e => setTrackForm({ ...trackForm, targetMinutesPerWeek: e.target.value })}
            placeholder="300"
          />
          <div>
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Color</label>
            <div className="flex gap-2 flex-wrap">
              {TRACK_COLORS.map((c, idx) => (
                <button
                  key={c}
                  onClick={() => setTrackForm({ ...trackForm, colorIdx: idx })}
                  className="w-8 h-8 rounded-lg cursor-pointer transition-all"
                  style={{
                    backgroundColor: c,
                    outline: trackForm.colorIdx === idx ? `2px solid ${c}` : 'none',
                    outlineOffset: '2px',
                    opacity: trackForm.colorIdx === idx ? 1 : 0.5,
                  }}
                />
              ))}
            </div>
          </div>
          <Button variant="gradient" onClick={addTrack} disabled={!trackForm.name.trim()}>
            Create Track
          </Button>
        </div>
      </Modal>

      {/* Quick Log Modal */}
      <Modal open={showQuickLog} onClose={() => setShowQuickLog(false)} title="Log Study Session">
        <div className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Track</label>
            <div className="flex gap-2 flex-wrap">
              {tracks.map(t => (
                <button
                  key={t.id}
                  onClick={() => setLogForm({ ...logForm, trackId: t.id! })}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all border"
                  style={{
                    backgroundColor: logForm.trackId === t.id ? t.color + '20' : 'var(--bg-secondary)',
                    color: logForm.trackId === t.id ? t.color : 'var(--muted)',
                    borderColor: logForm.trackId === t.id ? t.color + '40' : 'var(--surface-border)',
                  }}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Duration</label>
            <div className="flex gap-2 flex-wrap">
              {['15', '30', '45', '60', '90', '120'].map(d => (
                <button
                  key={d}
                  onClick={() => setLogForm({ ...logForm, duration: d })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all border ${
                    logForm.duration === d
                      ? 'bg-[var(--primary)]/15 text-[var(--primary)] border-[var(--primary)]/30'
                      : 'bg-[var(--bg-secondary)] text-[var(--muted)] border-[var(--surface-border)]'
                  }`}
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
            <label className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider mb-2 block">Notes (optional)</label>
            <textarea
              value={logForm.notes}
              onChange={e => setLogForm({ ...logForm, notes: e.target.value })}
              className="w-full bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-3 text-sm outline-none resize-none h-16 focus:border-[var(--primary)]/50 transition-all placeholder:text-[var(--muted)]/50"
              placeholder="What did you cover?"
            />
          </div>
          <Button variant="gradient" onClick={quickLog} disabled={!logForm.trackId}>
            Log Session
          </Button>
        </div>
      </Modal>
    </div>
  );
}
