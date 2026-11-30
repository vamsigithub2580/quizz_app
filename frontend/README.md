# Quizz App – React + Tailwind frontend

Frontend for the Spring Boot `QuizzApp` backend
(`github.com/vamsi-krishna2580/quizz_app`). Same look and feel as the original
`quizz_app.html`: dark mode, timer with pause, instant feedback, results gauge,
review list, leaderboard and an add-question form.

## Run it

```bash
# 1. backend (MySQL running, database quizz_db) – http://localhost:8080
./mvnw spring-boot:run

# 2. frontend – http://localhost:5173
npm install
npm run dev
```

In development Vite proxies `/api/*` to `http://localhost:8080`, so **no CORS
setup is needed**. Change the target in `vite.config.js` if your backend uses a
different port.

## How the UI maps to the backend

| UI action                | Backend call                                              |
| ------------------------ | --------------------------------------------------------- |
| Load categories / counts | `GET /question/getAllQuestions` (grouped by `category`)    |
| Start quiz (a category)  | `POST /quizz/create?title&category&numQ` → `GET /quizz/{id}` |
| Finish quiz              | `POST /quizz/result/{id}` with `[{id, response}]` in order |
| Add Question             | `POST /question/`                                          |

Things the backend doesn't have, and what the UI does instead:

- **All Topics** – the backend builds a quiz from a single category, so a mixed
  quiz is sampled in the browser and scored locally.
- **Difficulty** – there is no difficulty field, so Easy/Medium/Hard only change
  the timer and the points per answer.
- **Explanations** – not stored; after answering, the correct option is shown.
- **Leaderboard** – kept in `localStorage` (no backend endpoint for it).

## Production build

```bash
npm run build      # outputs dist/
```

If `dist/` is served from a different origin than the API, set
`VITE_API_URL=http://your-api-host:8080` at build time and enable CORS on the
backend, e.g.:

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**").allowedOrigins("http://localhost:5173");
    }
}
```
