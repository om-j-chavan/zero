import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { db } from '../../core/db';
import { Play, Square, RotateCcw } from 'lucide-react';

export default function FocusTimer() {
  const [duration, setDuration] = useState(25);
  const [running, setRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [completed, setCompleted] = useState(false);
  const deadlineRef = useRef(0);
  const startTimeRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) {
        setRunning(false); setCompleted(true);
        db.sessions.add({ type: 'focus', duration: duration * 60, completed: true, timestamp: Date.now() });
        return;
      }
      requestAnimationFrame(tick);
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [running, duration]);

  const start = () => {
    deadlineRef.current = Date.now() + duration * 60 * 1000;
    startTimeRef.current = Date.now();
    setTimeLeft(duration * 60); setRunning(true); setCompleted(false);
  };

  const stop = () => {
    setRunning(false);
    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    db.sessions.add({ type: 'focus', duration: elapsed, completed: false, timestamp: Date.now() });
  };

  const reset = () => { setRunning(false); setTimeLeft(0); setCompleted(false); };

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const progress = running || timeLeft > 0 ? 1 - timeLeft / (duration * 60) : 0;
  const circumference = 2 * Math.PI * 90;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <h2 className="text-xl font-bold">Focus</h2>

      <Card className="flex flex-col items-center gap-8 py-8 sm:py-12">
        {/* Duration selector */}
        {!running && timeLeft === 0 && !completed && (
          <div className="flex flex-col items-center gap-3">
            <p className="text-xs font-medium text-[var(--muted)] uppercase tracking-wider">Session length</p>
            <div className="flex gap-2">
              {[15, 25, 45, 60].map((m) => (
                <motion.button
                  key={m} whileTap={{ scale: 0.95 }}
                  onClick={() => setDuration(m)}
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl text-sm font-semibold cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-0.5 ${
                    duration === m
                      ? 'bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/25 shadow-sm shadow-[var(--primary-glow)]'
                      : 'bg-[var(--bg-secondary)] text-[var(--muted)] border border-[var(--surface-border)] hover:text-[var(--text-secondary)]'
                  }`}
                >
                  <span className="text-lg font-bold">{m}</span>
                  <span className="text-[10px]">min</span>
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Timer ring */}
        <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="90" fill="none" stroke="var(--surface-border)" strokeWidth="5" />
            <motion.circle
              cx="100" cy="100" r="90" fill="none" strokeWidth="5" strokeLinecap="round"
              stroke="url(#focus-gradient)"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: circumference * (1 - progress) }}
              transition={{ duration: 0.3 }}
            />
            <defs>
              <linearGradient id="focus-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="var(--gradient-start)" />
                <stop offset="100%" stopColor="var(--gradient-end)" />
              </linearGradient>
            </defs>
          </svg>
          {/* Glow effect when running */}
          {running && (
            <div className="absolute inset-4 rounded-full bg-[var(--primary)]/3 animate-pulse" />
          )}
          <div className="relative flex flex-col items-center">
            <span className="text-4xl sm:text-5xl font-bold tabular-nums">
              {running || timeLeft > 0 ? `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}` : `${duration}:00`}
            </span>
            {running && <span className="text-[10px] text-[var(--muted)] mt-1 uppercase tracking-widest">focusing</span>}
          </div>
        </div>

        {completed && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-1">
            <span className="text-2xl">{'\u{1F389}'}</span>
            <p className="text-[var(--success)] font-semibold text-sm">Session complete!</p>
          </motion.div>
        )}

        <div className="flex gap-3">
          {!running && !completed && (
            <Button variant="gradient" size="lg" onClick={start} className="flex items-center gap-2">
              <Play size={18} /> Start Focus
            </Button>
          )}
          {running && (
            <Button variant="danger" size="lg" onClick={stop} className="flex items-center gap-2">
              <Square size={16} /> Stop
            </Button>
          )}
          {(completed || (!running && timeLeft > 0)) && (
            <Button variant="secondary" size="lg" onClick={reset} className="flex items-center gap-2">
              <RotateCcw size={16} /> Reset
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
