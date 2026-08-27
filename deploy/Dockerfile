# Both deployed images come out of this file so the pnpm install and the Nx
# build run once and each target reuses the same layer.

FROM node:24-alpine AS base
WORKDIR /app
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
# the daemon outlives the RUN step and leaves the build hanging
ENV NX_DAEMON=false
RUN corepack enable

FROM base AS build
COPY . .
RUN --mount=type=cache,target=/pnpm/.pnpm-store pnpm install --frozen-lockfile
RUN pnpm exec nx run-many -t build --projects=pokemon-user-backend,pokemon-ui

# the migration CLI reads mikro-orm.config.ts and the TS sources under src, so
# this image keeps the full workspace rather than a --prod install of dist
FROM build AS api
COPY deploy/api-entrypoint.sh /usr/local/bin/api-entrypoint
RUN chmod +x /usr/local/bin/api-entrypoint
EXPOSE 3000
ENTRYPOINT ["/usr/local/bin/api-entrypoint"]

FROM nginx:1.29-alpine AS web
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/packages/pokemon-ui /usr/share/nginx/html
EXPOSE 80
