# syntax=docker/dockerfile:1
# Build context: repo root  →  docker build -f apps/admin/Dockerfile .
FROM node:24-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json ./
COPY packages/ui/package.json packages/ui/
COPY apps/web/package.json apps/web/
COPY apps/admin/package.json apps/admin/
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY packages/ui packages/ui
COPY apps/admin apps/admin
RUN npm run build -w apps/admin

FROM nginx:stable-alpine AS runtime
COPY infra/nginx/spa.conf /etc/nginx/conf.d/default.conf
COPY --from=build /repo/apps/admin/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
