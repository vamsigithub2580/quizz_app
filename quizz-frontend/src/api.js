// Thin client for the Spring Boot backend (QuizzApp).
//
// Endpoints used:
//   GET  /question/getAllQuestions      -> Question[]
//   POST /question/                     -> create a question
//   POST /quizz/create?title&category&numQ -> "Quizz Created with id = N"
//   GET  /quizz/{id}                    -> QuestionDto[] (no right answers)
//   POST /quizz/result/{id}  [{id, response}] -> number of correct answers

const BASE = import.meta.env.VITE_API_URL ?? '/api';

async function request(path, options) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, options);
  } catch {
    throw new Error('Cannot reach the quiz server. Is the Spring Boot backend running?');
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    if (!text || text.trim().startsWith('{') || text.trim().startsWith('<')) {
      throw new Error(`Server error (${res.status}). Check that the backend and MySQL are running.`);
    }
    throw new Error(text);
  }
  return res;
}

const jsonHeaders = { 'Content-Type': 'application/json' };

export async function fetchQuestions() {
  const res = await request('/question/getAllQuestions');
  return res.json();
}

export async function addQuestion(question) {
  await request('/question/', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(question),
  });
}

export async function createQuiz({ title, category, numQ }) {
  const params = new URLSearchParams({ title, category, numQ: String(numQ) });
  const res = await request(`/quizz/create?${params}`, { method: 'POST' });
  const text = await res.text();
  const match = text.match(/=\s*(\d+)/);
  if (!match) throw new Error('Unexpected response while creating the quiz.');
  return Number(match[1]);
}

export async function fetchQuiz(id) {
  const res = await request(`/quizz/${id}`);
  return res.json();
}

// `responses` must be in the same order as the quiz questions.
export async function submitResult(id, responses) {
  const res = await request(`/quizz/result/${id}`, {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(responses),
  });
  return Number(await res.text());
}
