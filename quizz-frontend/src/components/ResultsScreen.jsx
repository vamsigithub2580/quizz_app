import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Award, Check, ChevronDown, ListChecks, Loader2, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { LETTERS } from '../constants';

const CIRCUMFERENCE = 2 * Math.PI * 52; // ~326.72

export default function ResultsScreen({ result, onPlayAgain, onChangeSettings, onSaveScore, starting }) {
  const { answers, score, totalTime, serverCorrect } = result;
  const total = answers.length;
  const localCorrect = answers.filter((a) => a.isCorrect).length;
  // The server's count is authoritative when we have it.
  const correct = Number.isFinite(serverCorrect) ? serverCorrect : localCorrect;
  const accuracy = total ? Math.round((correct / total) * 100) : 0;

  const [offset, setOffset] = useState(CIRCUMFERENCE);
  const [pct, setPct] = useState(0);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const fired = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => setOffset(CIRCUMFERENCE - (accuracy / 100) * CIRCUMFERENCE), 100);
    const step = Math.max(1, Math.ceil(accuracy / 25));
    let current = 0;
    const id = setInterval(() => {
      current += step;
      if (current >= accuracy) {
        current = accuracy;
        clearInterval(id);
      }
      setPct(current);
    }, 30);
    if (accuracy >= 80 && !fired.current) {
      fired.current = true;
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    }
    return () => {
      clearTimeout(t);
      clearInterval(id);
    };
  }, [accuracy]);

  const tier =
    accuracy >= 80
      ? { badge: 'Top Performer', headline: 'Outstanding Mastery!', sub: 'You crushed this quiz with impressive speed and precision.' }
      : accuracy >= 50
      ? { badge: 'Well Done', headline: 'Solid Performance!', sub: 'Good job! Review the missed questions below to hit 100% next time.' }
      : { badge: 'Learning Mode', headline: 'Keep Practicing!', sub: 'Every attempt builds knowledge. Check the correct answers below.' };

  function save() {
    onSaveScore({ name: name.trim() || 'Anonymous Challenger', score, accuracy, category: result.category });
    setSaved(true);
  }

  return (
    <section className="animate-slide-up space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/40 dark:shadow-none">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Gauge */}
          <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full" viewBox="0 0 120 120">
              <circle className="text-slate-100 dark:text-slate-800" strokeWidth="10" stroke="currentColor" fill="transparent" r="52" cx="60" cy="60" />
              <circle
                className="text-indigo-600 dark:text-indigo-400 circle-progress"
                strokeWidth="10"
                stroke="currentColor"
                fill="transparent"
                r="52"
                cx="60"
                cy="60"
                strokeLinecap="round"
                strokeDasharray={CIRCUMFERENCE}
                strokeDashoffset={offset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-extrabold text-slate-900 dark:text-white">{pct}%</span>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Accuracy</span>
            </div>
          </div>

          {/* Headline + metrics */}
          <div className="flex-1 text-center md:text-left space-y-4 w-full">
            <div>
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 mb-2">
                {tier.badge}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">{tier.headline}</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{tier.sub}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Score</div>
                <div className="text-lg font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">{score} pts</div>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/50">
                <div className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">Correct</div>
                <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {correct} / {total}
                </div>
              </div>
              <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/50">
                <div className="text-xs text-rose-700 dark:text-rose-400 font-medium">Incorrect</div>
                <div className="text-lg font-extrabold text-rose-600 dark:text-rose-400 mt-0.5">{total - correct}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Time Taken</div>
                <div className="text-lg font-extrabold text-slate-800 dark:text-slate-200 mt-0.5">{totalTime}s</div>
              </div>
            </div>
          </div>
        </div>

        {/* Save score */}
        {!saved && (
          <div className="mt-7 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 shrink-0">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Save to Leaderboard:</span>
            </div>
            <div className="flex w-full sm:flex-1 gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && save()}
                maxLength={20}
                placeholder="Enter your name or alias..."
                className="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={save}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-sm transition-all shrink-0"
              >
                Save Score
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={onPlayAgain}
            disabled={starting}
            className="flex-1 py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-70 text-white font-bold text-sm shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center gap-2"
          >
            {starting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
            Play Again (Same Settings)
          </button>
          <button
            onClick={onChangeSettings}
            className="flex-1 py-3.5 px-6 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-sm transition-all flex items-center justify-center gap-2"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Change Category / Settings
          </button>
        </div>
      </div>

      {/* Review */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-indigo-500" />
            Detailed Question Review
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">Click any item to inspect</span>
        </div>

        <div className="space-y-3">
          {answers.map((item, idx) => {
            const { question: q } = item;
            const yourAnswer =
              item.selectedIndex >= 0
                ? `${LETTERS[item.selectedIndex]}. ${q.options[item.selectedIndex]}`
                : item.selectedIndex === -1
                ? 'Timed Out'
                : 'Skipped';
            const correctAnswer = q.correctIndex >= 0 ? `${LETTERS[q.correctIndex]}. ${q.options[q.correctIndex]}` : null;

            return (
              <details key={idx} className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 overflow-hidden">
                <summary className="flex items-center justify-between gap-3 p-4 cursor-pointer list-none select-none hover:bg-slate-100/70 dark:hover:bg-slate-800/60 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        item.isCorrect
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400'
                          : 'bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {item.isCorrect ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                    </span>
                    <span className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
                      {idx + 1}. {q.title}
                    </span>
                  </div>
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="px-4 pb-4 pt-2 border-t border-slate-200/60 dark:border-slate-800 text-xs sm:text-sm space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                    <span className="font-semibold text-slate-500 dark:text-slate-400 w-28 shrink-0">Your Answer:</span>
                    <span className={`font-bold ${item.isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {yourAnswer}
                    </span>
                  </div>
                  {!item.isCorrect && correctAnswer && (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                      <span className="font-semibold text-slate-500 dark:text-slate-400 w-28 shrink-0">Correct Answer:</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{correctAnswer}</span>
                    </div>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </section>
  );
}
