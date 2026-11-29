FROM oven/bun:1.4.5 AS build

WORKDIR /app

COPY package.json bun.lock bunfig.toml ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json

RUN bun install --frozen-lockfile

COPY . .

RUN bun run lint
RUN bun run typecheck
RUN bun run build


FROM oven/bun:1.4.5 AS production

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3333

COPY --from=build --chown=bun:bun /app /app

USER bun

WORKDIR /app/apps/api

EXPOSE 3333

CMD ["bun", "run", "start"]