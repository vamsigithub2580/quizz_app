import { useMemo } from 'react';
import { AlertTriangle, FilePlus2, Loader2, Play, RefreshCw } from 'lucide-react';
import { ALL, DIFFICULTY_CONFIG, categoryMeta } from '../constants';

const stepBadge = 'w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xs';
const stepLabel = 'text-sm font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2';

function Segmented({ options, value, onChange }) {
  return (
    <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 dark:bg-slate-800/70 rounded-xl">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={
            o.value === value
              ? 'py-2.5 px-3 rounded-lg text-sm font-bold bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm transition-all'
              : 'py-2.5 px-3 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all'
          }
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function HomeScreen({ questions, status, error, onRetry, setup, onChange, onStart, starting, onAddQuestion }) {
  const counts = useMemo(() => {
    const map = new Map();
    questions.forEach((q) => map.set(q.category, (map.get(q.category) ?? 0) + 1));
    return map;
  }, [questions]);

  const categories = useMemo(() => [ALL, ...[...counts.keys()].filter(Boolean).sort()], [counts]);
  const available = setup.category === ALL ? questions.length : counts.get(setup.category) ?? 0;

  return (
    <section className="animate-slide-up space-y-8">
      {/* Hero */}
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-300 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          Interactive Knowledge Assessment
        </div>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Test your mastery across <span className="text-indigo-600 dark:text-indigo-400">curated topics.</span>
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed">
          Choose a category, calibrate your difficulty level, and beat the clock. Add your own custom questions or
          challenge the high score board.
        </p>
      </div>

      {/* Configuration card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 space-y-7">
        {/* Step 1 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className={stepLabel}>
              <span className={stepBadge}>1</span>
              Select Category
            </label>
            {status === 'ready' && (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {available} matching questions available
              </span>
            )}
          </div>

          {status === 'loading' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[74px] rounded-xl bg-slate-100 dark:bg-slate-800/60 animate-pulse" />
              ))}
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl border border-rose-200 dark:border-rose-800/80 bg-rose-50/60 dark:bg-rose-950/30 text-rose-900 dark:text-rose-100">
              <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
              <div className="flex-1 text-sm">
                <p className="font-bold">Couldn't load questions</p>
                <p className="opacity-90">{error}</p>
              </div>
              <button
                onClick={onRetry}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold"
              >
                <RefreshCw className="w-4 h-4" /> Retry
              </button>
            </div>
          )}

          {status === 'ready' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {categories.map((id) => {
                const count = id === ALL ? questions.length : counts.get(id);
                const meta = categoryMeta(id, count);
                const Icon = meta.icon;
                const selected = setup.category === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChange({ category: id })}
                    className={`text-left p-4 rounded-xl border transition-all flex items-start gap-3.5 group ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-950/40 ring-2 ring-indigo-500/20'
                        : 'border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-sm text-slate-900 dark:text-white truncate">{meta.name}</span>
                        <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          {count}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{meta.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Steps 2 & 3 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div className="space-y-3">
            <label className={stepLabel}>
              <span className={stepBadge}>2</span>
              Difficulty Level
            </label>
            <Segmented
              value={setup.difficulty}
              onChange={(difficulty) => onChange({ difficulty })}
              options={Object.entries(DIFFICULTY_CONFIG).map(([value, c]) => ({ value, label: c.label }))}
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">{DIFFICULTY_CONFIG[setup.difficulty].hint}</p>
          </div>

          <div className="space-y-3">
            <label className={stepLabel}>
              <span className={stepBadge}>3</span>
              Number of Questions
            </label>
            <Segmented
              value={setup.count}
              onChange={(count) => onChange({ count })}
              options={[5, 10, 15].map((n) => ({ value: n, label: `${n} Qs` }))}
            />
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Auto-advance after answer:</span>
              <label className="inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  aria-label="Auto-advance after answer"
                  checked={setup.autoAdvance}
                  onChange={(e) => onChange({ autoAdvance: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="relative w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600" />
              </label>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
          <button
            onClick={onStart}
            disabled={starting || status !== 'ready'}
            className="w-full sm:flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-base shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
          >
            {starting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Play className="w-5 h-5 fill-current" />}
            {starting ? 'Preparing quiz…' : 'Start Quiz Now'}
          </button>
          <button
            onClick={onAddQuestion}
            className="w-full sm:w-auto py-3.5 px-5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm transition-all flex items-center justify-center gap-2"
          >
            <FilePlus2 className="w-4 h-4 text-indigo-500" />
            Create Custom Question
          </button>
        </div>
      </div>
    </section>
  );
}
