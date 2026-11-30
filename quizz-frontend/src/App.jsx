import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import HomeScreen from './components/HomeScreen';
import QuizScreen from './components/QuizScreen';
import ResultsScreen from './components/ResultsScreen';
import LeaderboardModal from './components/LeaderboardModal';
import AddQuestionModal from './components/AddQuestionModal';
import { useToast } from './components/Toast';
import useLocalStorage from './hooks/useLocalStorage';
import * as api from './api';
import { ALL, shuffle } from './constants';

// Turn a backend question into the shape the UI uses. `meta` is the full
// Question (it carries category + rightAnswer); QuestionDto from /quizz/{id}
// deliberately does not, so we look it up from the loaded question list.
function toQuizQuestion(dto, meta, fallbackCategory) {
  const options = [dto.option1, dto.option2, dto.option3, dto.option4];
  return {
    id: dto.id,
    title: dto.title,
    category: meta?.category ?? fallbackCategory,
    options,
    correctIndex: meta ? options.indexOf(meta.rightAnswer) : -1,
  };
}

export default function App() {
  const toast = useToast();

  const [screen, setScreen] = useState('home'); // 'home' | 'quiz' | 'results'
  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState('');

  const [setup, setSetup] = useState({ category: ALL, difficulty: 'medium', count: 5, autoAdvance: false });
  const [session, setSession] = useState(null); // { quizId, questions }
  const [result, setResult] = useState(null);
  const [starting, setStarting] = useState(false);

  const [showAdd, setShowAdd] = useState(false);
  const [showBoard, setShowBoard] = useState(false);
  const [leaderboard, setLeaderboard] = useLocalStorage('quizz_leaderboard', []);

  const loadQuestions = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setStatus('loading');
    try {
      setQuestions(await api.fetchQuestions());
      setStatus('ready');
    } catch (e) {
      if (silent) return;
      setError(e.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  // Keep the selected category valid if the question list changes.
  useEffect(() => {
    if (status === 'ready' && setup.category !== ALL && !questions.some((q) => q.category === setup.category)) {
      setSetup((s) => ({ ...s, category: ALL }));
    }
  }, [questions, status, setup.category]);

  const goHome = () => {
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  async function startQuiz() {
    const pool = setup.category === ALL ? questions : questions.filter((q) => q.category === setup.category);
    if (pool.length === 0) {
      toast('No questions found in this category yet! Try adding one or choosing All Topics.', 'warning');
      return;
    }
    const numQ = Math.min(setup.count, pool.length);

    setStarting(true);
    try {
      let quizId = null;
      let list;

      if (setup.category === ALL) {
        // The backend can only build a quiz from ONE category, so a mixed quiz
        // is sampled here and scored locally.
        list = shuffle(pool)
          .slice(0, numQ)
          .map((q) => toQuizQuestion(q, q, setup.category));
      } else {
        quizId = await api.createQuiz({ title: `${setup.category} Quiz`, category: setup.category, numQ });
        const dtos = await api.fetchQuiz(quizId);
        const byId = new Map(questions.map((q) => [q.id, q]));
        list = dtos.map((d) => toQuizQuestion(d, byId.get(d.id), setup.category));
      }

      if (list.length === 0) throw new Error('The server returned an empty quiz.');
      setSession({ quizId, questions: list });
      setScreen('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setStarting(false);
    }
  }

  async function finishQuiz({ answers, score, totalTime }) {
    let serverCorrect = null;
    if (session.quizId != null) {
      try {
        // Responses must be in the same order as the quiz's questions.
        serverCorrect = await api.submitResult(
          session.quizId,
          answers.map((a) => ({
            id: a.question.id,
            response: a.selectedIndex >= 0 ? a.question.options[a.selectedIndex] : '',
          }))
        );
      } catch {
        toast('Could not verify your score with the server — showing local results.', 'warning');
      }
    }
    setResult({ answers, score, totalTime, serverCorrect, category: setup.category, runId: Date.now() });
    setScreen('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function saveScore(entry) {
    const next = [...leaderboard, { ...entry, date: new Date().toISOString().split('T')[0] }]
      .sort((a, b) => b.score - a.score || b.accuracy - a.accuracy)
      .slice(0, 15);
    setLeaderboard(next);
    toast(`Score saved for ${entry.name}!`, 'success');
    setShowBoard(true);
  }

  const categories = [...new Set(questions.map((q) => q.category).filter(Boolean))].sort();

  return (
    <div className="min-h-screen flex flex-col">
      <Header onHome={goHome} onAddQuestion={() => setShowAdd(true)} onLeaderboard={() => setShowBoard(true)} />

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col justify-center">
        {screen === 'home' && (
          <HomeScreen
            questions={questions}
            status={status}
            error={error}
            onRetry={() => loadQuestions()}
            setup={setup}
            onChange={(patch) => setSetup((s) => ({ ...s, ...patch }))}
            onStart={startQuiz}
            starting={starting}
            onAddQuestion={() => setShowAdd(true)}
          />
        )}

        {screen === 'quiz' && session && (
          <QuizScreen
            questions={session.questions}
            difficulty={setup.difficulty}
            autoAdvance={setup.autoAdvance}
            onFinish={finishQuiz}
            onQuit={goHome}
          />
        )}

        {screen === 'results' && result && (
          <ResultsScreen
            key={result.runId}
            result={result}
            starting={starting}
            onPlayAgain={startQuiz}
            onChangeSettings={goHome}
            onSaveScore={saveScore}
          />
        )}
      </main>

      <footer className="py-6 text-center text-xs text-slate-400 dark:text-slate-600">
        <p>Quizz App • Built with React, Tailwind CSS & Spring Boot</p>
      </footer>

      {showAdd && (
        <AddQuestionModal
          categories={categories}
          onClose={() => setShowAdd(false)}
          onSaved={() => loadQuestions({ silent: true })}
        />
      )}
      {showBoard && (
        <LeaderboardModal
          leaderboard={leaderboard}
          onClose={() => setShowBoard(false)}
          onClear={() => {
            setLeaderboard([]);
            toast('Leaderboard cleared.', 'info');
          }}
        />
      )}
    </div>
  );
}
