# pyDE API server (Express + Python execution engine) — used by Render.
FROM node:24-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 python3-venv ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Python environment the IDE runs user code in (auto-detected at /app/.venv/bin/python)
WORKDIR /app
RUN python3 -m venv /app/.venv \
  && /app/.venv/bin/pip install --no-cache-dir --disable-pip-version-check \
     black autopep8 pyflakes matplotlib numpy requests

RUN npm install -g pnpm@10

COPY . .
RUN pnpm install --frozen-lockfile \
  && pnpm --filter @workspace/api-server run build

# Code typed into the IDE runs as the unprivileged "node" user (uid 1000), which can
# change the Python environment and the output folder but cannot read server secrets.
RUN mkdir -p /app/output && chown -R node:node /app/.venv /app/output
ENV PYDE_SANDBOX_UID=1000 PYDE_SANDBOX_HOME=/home/node

ENV NODE_ENV=production
# Render provides PORT; default for local docker runs
ENV PORT=8080
EXPOSE 8080

# Create/update tables, then start the server
CMD ["sh", "-c", "cd /app/lib/db && npx drizzle-kit push --config ./drizzle.config.ts --force && cd /app && exec node --enable-source-maps artifacts/api-server/dist/index.mjs"]
