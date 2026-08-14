# Pokemon Interview — Tilt dev environment
#
# Prerequisites:
#   - Docker Desktop with Kubernetes enabled (or any local k8s cluster)
#   - tilt (https://docs.tilt.dev/install.html)
#
# Usage:
#   tilt up     — start everything
#   tilt down   — tear down all resources
#
# Services:
#   Postgres  → localhost:5432  (admin/admin, db: pokemon)  [k8s]
#   Backend   → localhost:3000/api                          [k8s + docker]
#   Frontend  → localhost:4200                              [local vite dev server]

watch_settings(ignore=['.nx/**', 'packages/**/vite.config.ts.timestamp-*.mjs'])

include('./tilt/postgres/Tiltfile')
include('./packages/pokemon-user-backend/Tiltfile')
include('./packages/pokemon-ui/Tiltfile')

# Pod readiness does not mean the port-forward answers yet, and a non-Tilt
# postgres squatting on 5432 must fail the credential probe instead of being
# migrated silently. The probe uses the same env names and defaults as
# mikro-orm.config.ts.
local_resource(
    'db: migration:up',
    cmd=[
        'bash', '-c',
        '''
cd packages/pokemon-user-backend
for i in $(seq 1 60); do
  node -e "const{Client}=require('pg');const e=process.env;const c=new Client({host:e.DB_HOST||'localhost',port:+(e.DB_PORT||5432),user:e.DB_USERNAME||'admin',password:e.DB_PASSWORD||'admin',database:e.DB_NAME||'pokemon',connectionTimeoutMillis:1500});c.connect().then(()=>c.end()).then(()=>process.exit(0),()=>process.exit(1))" \\
    && exec ../../node_modules/.bin/mikro-orm migration:up
  sleep 1
done
echo "postgres at ${DB_HOST:-localhost}:${DB_PORT:-5432} never answered with the expected credentials" >&2
exit 1
'''
    ],
    resource_deps=['pokemon-postgres'],
    labels=['database']
)

local_resource(
    'db: migration:create',
    cmd=[
        'bash', '-c',
        'cd packages/pokemon-user-backend && ../../node_modules/.bin/mikro-orm migration:create'
    ],
    resource_deps=['pokemon-postgres'],
    auto_init=False,
    trigger_mode=TRIGGER_MODE_MANUAL,
    labels=['database']
)
