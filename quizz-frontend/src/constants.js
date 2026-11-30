import { BookOpen, Code2, Atom, Globe, Landmark, Layers } from 'lucide-react';

export const ALL = 'All';
export const LETTERS = ['A', 'B', 'C', 'D'];

// The backend has no difficulty field, so difficulty only changes the timer
// and the scoring, not which questions are picked.
export const DIFFICULTY_CONFIG = {
  easy: { time: 25, multiplier: 10, label: 'Easy', hint: '25 seconds per question • 10 pts per correct answer' },
  medium: { time: 20, multiplier: 20, label: 'Medium', hint: '20 seconds per question • 20 pts + time bonus' },
  hard: { time: 15, multiplier: 30, label: 'Hard', hint: '15 seconds per question • 30 pts + high speed bonus' },
};

// Known categories get a nicer name/icon. Anything else coming from the
// database falls back to a generic tile.
const CATEGORY_META = {
  'Web Development': { name: 'Web Dev', icon: Code2, desc: 'HTML, CSS, JS & HTTP' },
  'Science & Tech': { name: 'Science & Tech', icon: Atom, desc: 'Physics, Space & Biology' },
  'General Knowledge': { name: 'General', icon: Globe, desc: 'Geography & World Facts' },
  History: { name: 'History', icon: Landmark, desc: 'Empires, Treaties & Eras' },
};

export function categoryMeta(id, count) {
  if (id === ALL) return { name: 'All Topics', icon: Layers, desc: 'Mixed bag of everything' };
  return (
    CATEGORY_META[id] ?? {
      name: id,
      icon: BookOpen,
      desc: `${count} question${count === 1 ? '' : 's'}`,
    }
  );
}

export const categoryLabel = (id) => (id === ALL ? 'All Topics' : categoryMeta(id, 0).name);

// Fisher-Yates
export function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function toggleTheme() {
  const isDark = document.documentElement.classList.toggle('dark');
  try {
    localStorage.setItem('quizz_theme', isDark ? 'dark' : 'light');
  } catch {
    /* storage unavailable */
  }
}
