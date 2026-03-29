import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { db } from '../../core/db';

type Step = 'problem' | 'options' | 'timer' | 'done';

const stepNames = ['Define', 'Options', 'Decide', 'Done'];

export default function OverthinkingBreaker() {
  const [step, setStep] = useState<Step>('problem');
  const [problem, setProblem] = useState('');
  const [options, setOptions] = useState<string[]>(['', '', '']);
  const [timeLeft, setTimeLeft] = useState(60);
  const [chosen, setChosen] = useState<string | null>(null);
  const deadlineRef = useRef<number>(0);

  useEffect(() => {
    if (step !== 'timer') return;
    deadlineRef.current = Date.now() + 60_000;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) { setStep('done'); saveDecision(null, true); return; }
      requestAnimationFrame(tick);
    };
    const id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [step]);

  const saveDecision = async (choice: string | null, timedOut: boolean) => {
    await db.decisions.add({ problem, options: options.filter(Boolean), chosen: choice, timedOut, timestamp: Date.now() });
  };

  const choose = (option: string) => { setChosen(option); setStep('done'); saveDecision(option, false); };

  const reset = () => { setStep('problem'); setProblem(''); setOptions(['', '', '']); setTimeLeft(60); setChosen(null); };

  const validOptions = options.filter(Boolean);
  const stepIndex = step === 'problem' ? 0 : step === 'options' ? 1 : step === 'timer' ? 2 : 3;

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <h2 className="text-xl font-bold">Decide Now</h2>

      {/* Step indicator */}
      <div className="flex items-center gap-1">
        {stepNames.map((name, i) => (
          <div key={name} className="flex-1 flex flex-col items-center gap-1.5">
            <div className="w-full h-1.5 rounded-full overflow-hidden bg-[var(--surface-border)]">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[var(--gradient-start)] to-[var(--gradient-end)]"
                initial={{ width: '0%' }}
                animate={{ width: i <= stepIndex ? '100%' : '0%' }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
            <span className={`text-[10px] font-medium transition-colors ${i <= stepIndex ? 'text-[var(--primary)]' : 'text-[var(--muted)]/50'}`}>
              {name}
            </span>
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 'problem' && (
          <motion.div key="problem" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            <Card className="flex flex-col gap-4">
              <div>
                <p className="font-medium text-sm mb-1">What are you overthinking?</p>
                <p className="text-xs text-[var(--muted)]">Name the decision. Be specific.</p>
              </div>
              <textarea
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="e.g. Should I take the job offer or stay at my current company?"
                className="bg-[var(--bg-secondary)] border border-[var(--surface-border)] rounded-xl px-4 py-3 text-sm text-[var(--text)] outline-none resize-none h-28 focus:border-[var(--primary)]/50 focus:shadow-[0_0_0_3px_var(--primary-glow)] transition-all placeholder:text-[var(--muted)]/50"
              />
              <Button variant="gradient" onClick={() => setStep('options')} disabled={!problem.trim()}>Continue</Button>
            </Card>
          </motion.div>
        )}

        {step === 'options' && (
          <motion.div key="options" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            <Card className="flex flex-col gap-4">
              <div>
                <p className="font-medium text-sm mb-1">List your options</p>
                <p className="text-xs text-[var(--muted)]">Maximum 3. Keep them clear and distinct.</p>
              </div>
              {options.map((opt, i) => (
                <Input key={i} placeholder={`Option ${i + 1}`} value={opt} onChange={(e) => { const next = [...options]; next[i] = e.target.value; setOptions(next); }} />
              ))}
              <Button variant="gradient" onClick={() => setStep('timer')} disabled={validOptions.length < 2}>Start Timer</Button>
            </Card>
          </motion.div>
        )}

        {step === 'timer' && (
          <motion.div key="timer" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
            <Card className="flex flex-col items-center gap-6 py-8 sm:py-10">
              <div className="text-center">
                <p className="font-semibold text-sm">No more thinking.</p>
                <p className="text-xs text-[var(--muted)] mt-0.5">Choose now or the timer chooses for you.</p>
              </div>

              {/* Timer circle */}
              <div className="relative w-36 h-36 sm:w-44 sm:h-44 flex items-center justify-center">
                <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="90" fill="none" stroke="var(--surface-border)" strokeWidth="6" />
                  <motion.circle
                    cx="100" cy="100" r="90" fill="none" strokeWidth="6" strokeLinecap="round"
                    stroke="url(#timer-gradient)"
                    strokeDasharray={565}
                    animate={{ strokeDashoffset: 565 * (1 - timeLeft / 60) }}
                  />
                  <defs>
                    <linearGradient id="timer-gradient" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--gradient-start)" />
                      <stop offset="100%" stopColor="var(--gradient-end)" />
                    </linearGradient>
                  </defs>
                </svg>
                <span className="text-4xl sm:text-5xl font-bold tabular-nums text-gradient">{timeLeft}s</span>
              </div>

              <div className="flex flex-col gap-2.5 w-full max-w-xs">
                {validOptions.map((opt, i) => (
                  <Button key={i} variant="secondary" size="lg" className="w-full text-left" onClick={() => choose(opt)}>
                    {opt}
                  </Button>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {step === 'done' && (
          <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }}>
            <Card glow className="flex flex-col items-center gap-5 py-10 text-center">
              {chosen ? (
                <>
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}
                    className="w-16 h-16 rounded-2xl bg-[var(--success)]/10 border border-[var(--success)]/20 flex items-center justify-center">
                    <span className="text-3xl">{'\u2713'}</span>
                  </motion.div>
                  <div>
                    <p className="font-semibold text-lg mb-1">Decision made</p>
                    <p className="text-gradient text-xl font-bold">{chosen}</p>
                  </div>
                </>
              ) : (
                <>
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.1 }}
                    className="w-16 h-16 rounded-2xl bg-[var(--warning)]/10 border border-[var(--warning)]/20 flex items-center justify-center">
                    <span className="text-3xl">{'\u23F0'}</span>
                  </motion.div>
                  <div>
                    <p className="font-semibold text-lg mb-1">Time's up!</p>
                    <p className="text-xs text-[var(--muted)] mb-2">First option wins by default</p>
                    <p className="text-gradient text-xl font-bold">{validOptions[0]}</p>
                  </div>
                </>
              )}
              <Button variant="secondary" onClick={reset} className="mt-2">New Decision</Button>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
