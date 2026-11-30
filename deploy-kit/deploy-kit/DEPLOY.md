# Deploy guide (first deployment, no CI/CD yet)

Architecture: one Linux server running 3 containers with Docker Compose.

    Browser ──► web (Caddy: React files + HTTPS) ──/api──► backend (Spring Boot) ──► db (MySQL)

Only `web` is exposed to the internet. `backend` and `db` are private.

## 1. Put the code in git (on your laptop)

Final repo layout:

    quizz_app/
      src/  pom.xml  mvnw ...        <- your existing backend
      Dockerfile                     <- from this kit
      docker-compose.yml             <- from this kit
      .dockerignore  .env.example    <- from this kit
      frontend/                      <- the React project (+ Dockerfile, Caddyfile from this kit)

Steps:
1. Copy this kit's files into the repo (replace `src/main/resources/application.properties`).
2. Copy the React project into `frontend/` (without `node_modules`/`dist`),
   then overwrite its Dockerfile/Caddyfile/.dockerignore with the ones in this kit.
3. Add `.env` to the repo's `.gitignore`.
4. `git add . && git commit -m "Prepare for deployment" && git push`

**First, change your MySQL root password** (the old one is in git history).

Running locally afterwards needs the password as an env variable, e.g.
`DB_PASSWORD=yourpass ./mvnw spring-boot:run` (add `SWAGGER_ENABLED=true` to get /docs).

## 2. Prepare the server (Ubuntu VPS or similar)

1. Create the server; allow ports 22, 80, 443 in its firewall.
2. Install Docker + the Compose plugin (official docs: docs.docker.com/engine/install/ubuntu).
3. `git clone <your repo url> && cd quizz_app`
4. `cp .env.example .env` and edit it (passwords, admin hash).

## 3. Start it

    docker compose up -d --build
    docker compose ps                # all three should be running
    docker compose logs -f backend   # watch it start; Ctrl+C to leave

Open `http://<server-ip>`. The question table starts EMPTY.

## 4. Load your questions

On your laptop:

    mysqldump -u root -p quizz_db question > questions.sql

Copy `questions.sql` to the server (scp), then:

    docker compose exec -T db sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" quizz_db' < questions.sql

(Or use the "Add Question" button; it asks for the admin username/password.)

## 5. Domain + HTTPS (optional but recommended)

Point a DNS A record at the server IP, set `DOMAIN=quiz.example.com` in `.env`,
then `docker compose up -d`. Caddy gets the certificate automatically.

## 6. Updating later (manual, this is what CI/CD will automate)

    git pull
    docker compose up -d --build
