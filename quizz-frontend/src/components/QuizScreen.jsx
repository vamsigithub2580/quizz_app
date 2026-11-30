import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle, ArrowRight, CheckCircle2, Loader2, LogOut, Pause, PauseCircle, Play, SkipForward, Sparkles, Timer, XCircle,
} from 'lucide-react';
import { DIFFICULTY_CONFIG, LETTERS } from '../constants';

const OPTION_BASE = 'w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-3.5';
const LETTER_BASE = 'w-8 h-8 rounded-lg font-bold text-sm flex items-center justify-center shrink-0';

export default function QuizScreen({ questions, difficulty, autoAdvance, onFinish, onQuit }) {
  const cfg = DIFFICULTY_CONFIG[difficulty];
  const total = questions.length;

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(cfg.time);
  const [paused, setPaused] = useState(false);
  const [answered, setAnswered] = useState(null); // { selectedIndex, isCorrect, earned, timedOut }
  const [finishing, setFinishing] = useState(false);

  const answersRef = useRef([]);
  const totalTimeRef = useRef(0);
  const finishingRef = useRef(false);

  const q = questions[index];
  const isLast = index === total - 1;

  // Countdown: ticks only while a question is open and the quiz isn't paused.
  useEffect(() => {
    if (answered || paused || finishing) return;
    const id = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(id);
  }, [index, answered, paused, finishing]);

  useEffect(() => {
    if (timeLeft <= 0 && !answered) setAnswered(record(-1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  // Optional auto-advance after the feedback has been shown.
  useEffect(() => {
    if (!answered || !autoAdvance) return;
    const id = setTimeout(advance, 1800);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answered]);

  // selectedIndex: 0-3 = chosen option, -1 = timed out, -2 = skipped
  function record(selectedIndex) {
    const elapsed = selectedIndex === -1 ? cfg.time : Math.min(cfg.time, Math.max(1, cfg.time - timeLeft));
    const isCorrect = selectedIndex >= 0 && selectedIndex === q.correctIndex;
    const earned = isCorrect ? cfg.multiplier + Math.round((timeLeft / cfg.time) * 10) : 0;
    totalTimeRef.current += elapsed;
    answersRef.current.push({ question: q, selectedIndex, isCorrect, timeSpent: elapsed });
    if (earned) setScore((s) => s + earned);
    return { selectedIndex, isCorrect, earned, timedOut: selectedIndex === -1 };
  }

  function selectAnswer(i) {
    if (answered || paused || finishingRef.current) return;
    setAnswered(record(i));
  }

  function skip() {
    if (answered || finishingRef.current) return;
    record(-2);
    advance();
  }

  async function advance() {
    if (!isLast) {
      setIndex((i) => i + 1);
      setTimeLeft(cfg.time);
      setAnswered(null);
      setPaused(false);
      return;
    }
    if (finishingRef.current) return;
    finishingRef.current = true;
    setFinishing(true);
    await onFinish({ answers: answersRef.current, score, totalTime: totalTimeRef.current });
  }

  // ---- presentation helpers ----
  const timerClass =
    timeLeft <= 5
      ? 'bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 animate-pulse-fast'
      : timeLeft <= 10
      ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300'
      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100';

  function optionStyle(i) {
    if (!answered) {
      return {
        btn: `${OPTION_BASE} group border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-500 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/30`,
        letter: `${LETTER_BASE} bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-600 transition-colors`,
        icon: null,
      };
    }
    if (i === q.correctIndex) {
      return {
        btn: `${OPTION_BASE} border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/50`,
        letter: `${LETTER_BASE} bg-emerald-500 text-white`,
        icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
      };
    }
    if (i === answered.selectedIndex) {
      return {
        btn: `${OPTION_BASE} border-rose-500 bg-rose-50/80 dark:bg-rose-950/50 animate-shake`,
        letter: `${LETTER_BASE} bg-rose-500 text-white`,
        icon: <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
      };
    }
    return {
      btn: `${OPTION_BASE} border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 opacity-50`,
      letter: `${LETTER_BASE} bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300`,
      icon: null,
    };
  }

  let feedback = null;
  if (answered) {
    const unknown = q.correctIndex < 0;
    if (unknown) {
      feedback = { good: null, title: 'Answer recorded', body: 'Your score will be checked by the server at the end.' };
    } else if (answered.isCorrect) {
      feedback = { good: true, title: `Spot on! +${answered.earned} points`, body: 'Great answer — keep the streak going.' };
    } else {
      feedback = {
        good: false,
        title: answered.timedOut ? "Time's up!" : 'Not quite right',
        body: `The correct answer is ${LETTERS[q.correctIndex]}. ${q.options[q.correctIndex]}`,
      };
    }
  }

  const progress = ((index + (answered ? 1 : 0)) / total) * 100;

  return (
    <section className="space-y-6">
      {/* HUD */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="text-sm sm:text-base font-bold text-slate-800 dark:text-slate-100">
              Question {index + 1} of {total}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50">
              {q.category}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/60 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>{score} pts</span>
            </div>

            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-bold text-sm transition-colors ${timerClass}`}>
              <Timer className="w-4 h-4" />
              <span>{Math.max(0, timeLeft)}s</span>
            </div>

            <button
              onClick={() => !answered && setPaused((p) => !p)}
              disabled={!!answered}
              title="Pause / Resume Timer"
              aria-label="Pause or resume timer"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 text-slate-600 dark:text-slate-300 transition-colors"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="relative bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-lg shadow-slate-200/40 dark:shadow-none transition-all">
        {paused && (
          <div className="absolute inset-0 z-20 rounded-2xl bg-white/95 dark:bg-slate-900/95 glass-card flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <PauseCircle className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Quiz Paused</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Take a breather. Your timer is safely frozen.</p>
            </div>
            <button
              onClick={() => setPaused(false)}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-md transition-all"
            >
              Resume Quiz
            </button>
          </div>
        )}

        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
            {cfg.label}
          </span>
          <button
            onClick={onQuit}
            className="text-xs font-medium text-slate-400 hover:text-rose-500 transition-colors flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" /> Quit
          </button>
        </div>

        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug mb-6">{q.title}</h2>

        <div className="space-y-3">
          {q.options.map((opt, i) => {
            const s = optionStyle(i);
            return (
              <button key={i} type="button" onClick={() => selectAnswer(i)} disabled={!!answered} className={s.btn}>
                <span className={s.letter}>{LETTERS[i]}</span>
                <span className="font-medium text-sm sm:text-base text-slate-800 dark:text-slate-100 flex-1">{opt}</span>
                <span className="shrink-0">{s.icon}</span>
              </button>
            );
          })}
        </div>

        {feedback && (
          <div
            className={`mt-6 p-4 sm:p-5 rounded-xl border animate-fade-in ${
              feedback.good === true
                ? 'border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-100'
                : feedback.good === false
                ? 'border-rose-200 dark:border-rose-800/80 bg-rose-50/60 dark:bg-rose-950/30 text-rose-900 dark:text-rose-100'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 shrink-0">
                {feedback.good === true ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : feedback.good === false ? (
                  <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-slate-500" />
                )}
              </div>
              <div className="space-y-1 flex-1">
                <h4 className="font-bold text-sm sm:text-base">{feedback.title}</h4>
                <p className="text-xs sm:text-sm leading-relaxed opacity-90">{feedback.body}</p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          {!answered && (
            <button
              onClick={skip}
              disabled={finishing}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
            >
              Skip Question <SkipForward className="w-4 h-4" />
            </button>
          )}
          {answered && (
            <button
              onClick={advance}
              disabled={finishing}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70 text-white font-bold text-sm shadow-md shadow-indigo-500/20 transition-all flex items-center gap-2 ml-auto"
            >
              {finishing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Scoring…
                </>
              ) : (
                <>
                  <span>{isLast ? 'Finish & View Results' : 'Next Question'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
