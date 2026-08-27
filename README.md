# Pokemon Team Builder

A profile picks an ordered team of up to six from the first 150 Pokemon. NestJS
and MikroORM 7 on Postgres behind the API, React 19 served by Vite in front,
all of it running on a local Kubernetes cluster driven by Tilt. The database
rebuilds from committed migrations and a committed PokeAPI capture, so a fresh
clone needs the network only for installs.

The UI is deliberately plain: a profile picker with a one-field create form, a
grid of the 150, six team slots, and a save button. No router, no state
library. Selection and removal go by slot rather than by Pokemon, because the
same Pokemon can legitimately hold two slots. The type matchup views described
below are the only thing layered on top.

## Running it

Prerequisites: [nvm](https://github.com/nvm-sh/nvm#installing-and-updating) or
[mise](https://mise.jdx.dev) (both honor the repo's Node pin),
[Docker Desktop](https://www.docker.com/products/docker-desktop/) with
Kubernetes enabled, and [Tilt](https://docs.tilt.dev/install.html).

```bash
bash scripts/setup.sh   # verifies prerequisites, installs dependencies and Playwright browsers
tilt up
```

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:4200 |
| Backend  | http://localhost:3000/api |
| Postgres | localhost:5432 (database `pokemon`, user `admin`, password `admin`) |

Tilt builds the backend, deploys Postgres, waits for the database to answer
with the expected credentials, and runs migrations, which create the schema and
seed the 150 Pokemon along with their elemental types. `tilt down` removes
everything.

## Screenshots

Generated from the live UI by a Playwright spec rather than captured by hand,
so they cannot drift from what the app renders. With the stack up, regenerate
all four with `pnpm run media`.

![A partial team, each slot carrying its types and its matchup counts](docs/media/grid-partial-team.png)

![The matchup matrix with the docked bar below it](docs/media/type-matchups.png)

![The same Pokemon holding two slots](docs/media/duplicate-slots.png)

![The create profile form](docs/media/create-profile.png)

## The schema

Five tables. `profile` (uuid key, unique name), `pokemon` (keyed by National
Pokedex number, immutable reference data), `team_member`, and the two typing
tables covered in the next section:

```sql
CREATE TABLE team_member (
  profile_id  uuid     NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  slot        smallint NOT NULL CHECK (slot BETWEEN 1 AND 6),
  pokemon_id  integer  NOT NULL REFERENCES pokemon(id),
  PRIMARY KEY (profile_id, slot)
);
```

A team is an ordered sequence, not a set. Slot 1 joins the battle first, and
since switching costs a turn, that ordering is a choice the player authored.
A plain many-to-many pivot stores a set and hands the order back however the
database feels like producing it, which throws player data away. So the
relationship is a real entity with a slot column, reads come back
`ORDER BY slot`, and the write path round-trips the submitted array verbatim.

The key does double duty: one row per `(profile_id, slot)` plus the CHECK
bound means a seventh member cannot exist, with no trigger. Nothing constrains
`pokemon_id`, so the same Pokemon can hold two slots on purpose, the way a
player might run two of a species with different builds. Slot is assigned
server-side from array position, so clients cannot create gaps.

Team submission is a PUT of the full array, delete-and-insert in one
transaction. The handler locks the profile row first, so two concurrent
submissions serialize and the later one wins whole, never an interleaved team.
An empty PUT clears the team, and the UI's save button submits the selection
as it stands, empty included, which is how a saved team is cleared.

The full reasoning, including the alternatives that lost, is in
`.engrata/decisions/0001-team-schema-and-api-semantics.md`.

## Type matchups

Two more tables carry the typing data. The `type` table holds the eighteen
elemental types on PokeAPI's own ids, and `pokemon_type` is the pivot, because
a Pokemon can have two of them:

```sql
CREATE TABLE pokemon_type (
  pokemon_id  integer  NOT NULL REFERENCES pokemon(id) ON DELETE CASCADE,
  slot        smallint NOT NULL CHECK (slot BETWEEN 1 AND 2),
  type_id     smallint NOT NULL REFERENCES type(id),
  PRIMARY KEY (pokemon_id, slot)
);
```

The damage chart itself stays out of the database. Every view works out its
matchups in the browser, so the whole chart ships in the bundle as reference
data and nothing is fetched for it.

Three commands own that data:

```bash
pnpm capture:types   # refetch the typings and both damage charts from PokeAPI
pnpm verify:types    # prove the two captured charts transpose onto each other
pnpm seed:types      # load the committed capture into a database already up
```

The capture script writes `attack.json` and `defense.json` from one fetch.
PokeAPI publishes both directions of every relation, so capturing them
separately and then comparing all 324 cells catches a bad capture that one file
on its own could not. Only `attack.json` is read at runtime, and `defense.json`
is there to be diffed against it by `pnpm verify:types`, which runs inside
`pnpm check`.

Keeping the capture as a committed artifact is what lets a refetch happen
without invalidating a migration that has already shipped. The seed migration
and `pnpm seed:types` call the same function, which upserts on natural keys and
drops any slot the new capture no longer lists, so running it against a
database that is already seeded brings that database up to date.

Damage runs in two directions and they are not transposes of each other. Taking
damage multiplies a member's own types together, which is where 4x and 0.25x
come from. Dealing damage takes the better of them, on the assumption that a
member attacks with its own types.

A zero means opposite things by direction. Taking damage it is an immunity and
the best cell on the board. Dealing it, a wall. So every view colors by a
severity tier ordered best to worst for the reader rather than by the raw
multiplier, which would read backwards on one side of the toggle.

Three views read the same analysis module, so no two of them can quietly
disagree about the same team:

- **The matrix**, a row per filled slot and a column per type, in whichever
  direction the toggle is set to.
- **Slot badges**, three counts and the one notable matchup, on each team card.
- **The dock**, which previews what a candidate would change before you pick
  it. A gap closed and a matchup merely deepened are reported apart, and the
  dock counts where a pick piles onto something the team already answers.

## API

| Method | Path | Behavior |
|---|---|---|
| GET | `/api/pokemon` | The 150: id, name, and one or two elemental types in slot order. |
| GET | `/api/profiles` | Profiles, sorted by name. |
| POST | `/api/profiles` | Create from `{name}`, trimmed before validation. 400 for a blank or over-50-character name. 409 when the name is taken, settled by the database constraint rather than check-then-insert. |
| GET | `/api/profiles/:profileId/team` | `{pokemonIds}` in slot order. 404 for an unknown profile. |
| PUT | `/api/profiles/:profileId/team` | Full replace, slot from array position, response round-trips the array. 400 for a seventh member or an unknown Pokemon id, 404 for an unknown profile. |
| GET | `/api/health` | `{status}`. 503 when the database probe fails. The error itself stays out of the response. CI waits on this before it runs the API suite. |

## Tests

```bash
pnpm lint        # eslint over the packages, pnpm lint:fix to autofix
pnpm typecheck   # tsc --noEmit over all four packages
pnpm test:unit   # unit specs for both apps, nothing else needs to run
pnpm test:api    # the API suite over HTTP, needs a backend on :3000
pnpm test:ui     # Playwright smoke test in a browser, needs `tilt up` running
pnpm test        # unit and API together
pnpm check       # lint, typecheck, data check, unit specs, builds. Runs on a bare checkout
pnpm check:all   # the same, plus the API and UI e2e suites, needs `tilt up` running
```

The smoke test drives a real browser against the running stack and asserts the
seeded grid renders through the live API. Setup installs the Playwright
browsers.

The API suite in `packages/pokemon-user-backend-e2e` is the middle one. It
calls the backend over HTTP and mocks nothing, so a request goes through
everything a browser's request would: the global pipe, the controller,
MikroORM, and Postgres. This suite covers the rules the API enforces. Two
more rules live in the database, the slot CHECK and the profile-row lock.
Neither can fire from an HTTP request, so only the unit specs describe them.

CI lives in `.github/workflows/ci.yaml` and runs on every pull request and every push to `main`. The first job runs `pnpm check`: lint, typecheck, the type data cross-check, the unit tests, and a build of `pokemon-ui` and `pokemon-user-backend`. The second job starts Postgres, runs the migrations, boots the backend, waits for `/api/health` to answer, then runs the API suite against it. If one of those API rules breaks, the pull request that broke it is where you find out.

## Lint on commit

The exercise did not ask for this. It is tooling I have added to prior
personal projects and contributed to my employer's projects, set up here to
show some of what I do on my own.

I use `husky` to install a git pre-commit hook. On commit the hook runs `lint-staged`, which has eslint fix staged TS/TSX/JS/JSX/MJS files and then restages them. Beyond that nothing I found did what I wanted, so I solved it myself. Partially staged files are skipped because putting your unstaged work back over a line the fixer rewrote risks a merge conflict. A file that still fails lint afterward does not block the commit. CI already blocks on lint, so the hook is here to save a round trip rather than to enforce anything. The two triggers, `onPartiallyStaged` and `onLintError`, take a log level and an allow-or-block action in `lint-staged.config.mjs`, and adding `LINT_AUTOFIX=off` to your env disables it per machine without dirtying the repo. The package.json `prepare` script uses `|| exit 0` rather than `|| true`, since `cmd.exe` has no `true` and a failure there aborts the install.

## What I chose not to build, and why

**Move data.** Damage dealt assumes a member attacks with its own types, which
is usually true and sometimes wrong. Real movepools are a much larger capture
and a second matchup model resting on it, so the matrix and the dock name the
assumption on screen instead.

**Generation history.** The first 150 are Generation 1, and both the chart and
some of their typings have changed since. PokeAPI carries nine historical chart
entries across eight types, and seven of these 150 have an older typing on
record. Generation is a property of
the battle rather than of a Pokemon, so supporting it means one setting that
the chart, the typings and the roster all resolve under. The app uses the
modern chart and modern typings throughout, decided before any of this was
built.

**Telling a cancelled clash from a plain 1x.** Fire against Lapras is 0.5 times
2, and only the product survives, so 73 of the 575 neutral cells on dual-typed
members are hiding a clash. Separating the two needs a per-type breakdown
inside a cell with no room for one.

## Development notes

For anyone extending this:

- Validation is one global `ValidationPipe` in `main.ts`, with `whitelist`,
  `forbidNonWhitelisted`, and `transform` on. A bare `@Body` resolves its DTO
  through `design:paramtypes`, which the build does emit. An earlier premise
  that the build strips decorator metadata was wrong. New DTO properties still
  need class-validator decorators: a request carrying an undecorated property
  is rejected with a 400 through `forbidNonWhitelisted`.
- When creating new shared libraries, add the alias to `tsconfig.base.json` as
  a relative path from the repo root, like
  `./packages/<new-package>/src/index.ts`, since `baseUrl` became deprecated in
  TypeScript 6 and removing it was necessary before typechecking could run. If
  the package has its own vitest config, put the alias there too. Vitest
  resolves imports before vite plugins run, so the plugin is too late.
- One file keeps `baseUrl`, and it is
  `packages/pokemon-user-backend/tsconfig.orm-cli.json`. The MikroORM CLI
  compiles TypeScript through `@swc-node/register`, which needs `baseUrl`
  before it will follow the alias, and the seed migration reads the shared
  capture through that alias. The file sits outside the `tsc` project graph, so
  the deprecation never reaches a build. The root `package.json` points the CLI
  at it through `mikro-orm.tsConfigPath`, and `pnpm seed:types` passes the same
  path in `SWC_NODE_PROJECT`.
- Nx creates `test` and `typecheck` automatically for any package with a vite
  or vitest config. A package without one, like `pokemon-api-types`, needs them
  added explicitly to its own `project.json`. Packages inherit `lint` from the
  `@nx/eslint` plugin. When unsure, run `nx show project <name>` to see what a
  package actually has, which is not the same thing as what's in `project.json`.
- Vite and Vitest compile without typechecking, so a type error is not caught
  by a dev server or a test run. Only `pnpm typecheck` and CI will catch it.
- Backend relative imports are extensionless except in `main.ts` and
  `app.module.ts`, which carry `.js`. The MikroORM CLI loads the config and
  the entity graph and its loader cannot resolve `.js` specifiers onto `.ts`
  files, so everything on that load path stays extensionless.
- The team size cap lives once, as `MAX_TEAM_SIZE` in
  `packages/pokemon-api-types`. The schema's CHECK mirrors it, the API error
  message cites it, and the UI disables the grid with it.

## Sprites

The 150 sprites are from
[PokeAPI's sprite repository](https://github.com/PokeAPI/sprites), captured
once at seed time and vendored into `packages/pokemon-ui/public/sprites/` so
the running app makes no third-party requests. Pokemon and Pokemon character
names are trademarks of Nintendo.

## Reading the history

The repo carries two intertwined histories. The code alone:

```bash
git log --oneline -- ':!.engrata'
```

The working layer, decision records, work tracking, and session notes beside
it:

```bash
git log --oneline -- .engrata/
```
