# ---- build stage: turn the React app into static files ----
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY ../deploy-kit/deploy-kit/frontend .
RUN npm run build

# ---- run stage: Caddy serves the files and forwards /api to the backend ----
FROM caddy:2-alpine
COPY --from=build /app/dist /srv
COPY Caddyfile /etc/caddy/Caddyfile
