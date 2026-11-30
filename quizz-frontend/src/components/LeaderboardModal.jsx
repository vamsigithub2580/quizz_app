import { Trophy } from 'lucide-react';
import Modal from './Modal';
import { categoryLabel } from '../constants';

const MEDALS = [
  'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 border-amber-300 dark:border-amber-800',
  'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700',
  'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-400 border-orange-300 dark:border-orange-800',
];

export default function LeaderboardModal({ leaderboard, onClose, onClear }) {
  return (
    <Modal title="Hall of Fame" icon={Trophy} iconClass="text-amber-500" maxHeight="max-h-[85vh]" onClose={onClose}>
      <div className="p-6 overflow-y-auto space-y-2.5 flex-1">
        {leaderboard.length === 0 ? (
          <p className="text-center text-sm text-slate-500 py-8">No scores recorded yet. Complete a quiz to claim #1!</p>
        ) : (
          leaderboard.map((entry, idx) => (
            <div
              key={`${entry.name}-${entry.date}-${idx}`}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-7 h-7 rounded-lg border font-extrabold text-xs flex items-center justify-center shrink-0 ${
                    idx < 3 ? MEDALS[idx] : 'bg-slate-100 dark:bg-slate-800/60 text-slate-500 border-transparent'
                  }`}
                >
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{entry.name}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {categoryLabel(entry.category)} • {entry.accuracy}% acc
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400">{entry.score} pts</span>
                <div className="text-[10px] text-slate-400">{entry.date}</div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="px-6 py-3.5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <button onClick={onClear} className="text-xs font-semibold text-rose-500 hover:underline">
          Reset Scores
        </button>
        <button onClick={onClose} className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-700 text-white text-xs font-bold">
          Close
        </button>
      </div>
    </Modal>
  );
}
