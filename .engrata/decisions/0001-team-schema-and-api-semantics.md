# 0001: Team schema and API semantics

Status: accepted
Date: 2026-08-14

Drafted before the build session. The build follows this record, and verdicts from the design review get appended below as they happen.

## Context

The exercise asks for a Profile table, a Pokemon table, and a relationship between them, with a UI that picks up to 6 Pokemon for a profile. The shape of the relationship is left open. I'm settling the schema and the write semantics here before any code exists.

## Team membership is its own table with a slot

```sql
CREATE TABLE team_member (
  profile_id  uuid     NOT NULL REFERENCES profile(id) ON DELETE CASCADE,
  slot        smallint NOT NULL CHECK (slot BETWEEN 1 AND 6),
  pokemon_id  integer  NOT NULL REFERENCES pokemon(id),
  PRIMARY KEY (profile_id, slot)
);
```

A team is an ordered sequence. Slot 1 decides which Pokemon joins the battle first, and since switching costs a turn, that pick sets the precedence for the rest of the fight. Order is data the player authored. A plain many-to-many collection models a set, and storing the team that way throws away the order the user chose, then hands it back in whatever order the database produces. Losing a choice the user made is data loss, so ordering goes in the base schema and doesn't wait for an enhancement. Reads come back `ORDER BY slot`, and the contract is round-trip: what a client submits is what it reads back, order included.

Two more properties come out of the key. Postgres allows one row per `(profile_id, slot)` pair, and the CHECK bounds slot to 1 through 6, so a seventh row can't exist. No trigger is needed. The API still checks team size at the edge so a caller gets a clean 400 rather than a constraint error, with the database as the backstop.

The two foreign keys behave differently on purpose. Deleting a profile takes its team rows with it through the cascade. The pokemon FK specifies no action at all, since pokemon rows are immutable reference data and nothing in the app deletes them.

Nothing constrains `pokemon_id`, so the same Pokemon can sit in two slots. That's permitted on purpose. A player might carry the same species twice with different movesets or stat spreads, and the product shouldn't remove a way of playing that someone might want. The team DTO carries no uniqueness rule on the array.

Rejected: a bare pivot keyed `(profile_id, pokemon_id)`. It's less code and MikroORM hands it to you as a `@ManyToMany` collection. It also can't store order. Duplicates become impossible as a side effect of the key rather than as a decision, and under that shape the six cap can't live in the schema without a trigger. The pivot also has nowhere to put data about the membership itself. With `team_member` as a real entity, a nickname or a held item per slot later is one new column, where the pivot would need a redesign. A relationship that picks up data of its own wants an association table. The cost of the slot table is a composite-key entity and some extra mapping code, and I'm paying it.

Slot gaps. Slots 1, 3, 5 with 2 and 4 empty is legal under this schema, and I accept that. A team of three is already legal, and the write path assigns slot from array position in the request, so a gap only exists if a client builds one deliberately. Enforcing contiguity takes a trigger or a deferred constraint and buys nothing here.

## The Pokemon primary key is the Pokedex number

The first 150 Pokemon are immutable reference data with a stable public identifier, so the table keys on the National Pokedex number and autoincrement stays off. The seed, the sprite URLs, and the UI all speak that number natively, and a surrogate key would add a mapping layer with nothing on the other side of the trade. Profile ids are uuids for the opposite reason, user-created rows exposed in URLs get a key you can't enumerate. One clarification: this key never governed duplicates. Whether a Pokemon can appear twice in a team is decided by `team_member`'s key, and I kept those two concerns separate on purpose.

## Sprite URLs are derived

The sprite URL is a pure function of the Pokedex number, so a stored `sprite_url` column would depend on the key transitively (3NF), and I'd be storing a derivable value 150 times. The API derives the URL at read time and hotlinks the official sprite repository.

Two alternatives stayed on the shelf. Vendoring the 150 PNGs into the repo makes the app hermetic for a few hundred kilobytes and a curl loop at seed time, and it becomes the right call the day the sprite host gets unreliable. The second was a nullable override column populated when a sprite 404s, rejected on mechanism: something has to observe the 404, and both homes for that observer are wrong at this size. A client-report endpoint takes "this URL is broken" from an unauthenticated caller and writes to the database on its word, and a server-side probe puts an outbound HTTP call inside a read path. If the sprite host ever changes its URL scheme, the fix is one migration then.

## Frontend connectivity

Dev traffic goes through a Vite proxy at `/api`, so the browser only ever talks to its own origin. The backend stays origin-agnostic and CORS stays off. The alternative was enabling CORS on the backend, rejected because it configures the server for a browser topology only the dev server has, and a real deployment would sit the app behind one origin anyway.

## PUT replaces the whole team

Team submission is a PUT of the full array. The handler deletes the profile's `team_member` rows and inserts the new set, slot taken from array position, all inside one transaction. Replace semantics keep the write path small and idempotent, and the transaction means two concurrent submissions resolve to one complete winner with no interleaved team. Partial edits like swapping one slot can arrive later without breaking this contract. The e2e suite gets a test that asserts exactly this behavior, two simultaneous submissions and one complete winner.

## Seed

The Pokemon list is captured from PokeAPI once at development time, committed statically, and inserted by an idempotent migration. Reference data this stable travels with the schema. Whether the sprites eventually get vendored alongside it is the one piece of this I'd revisit.

## Addendum (2026-08-14): design review verdicts

Review session: cd55deaf-7e15-45ad-916d-17c939e6b325. The base record stays as
written. Where a verdict supersedes a sentence above, the sentence is named here
and not rewritten in place.

**Duplicates stay.** The rationale lives in the game rather than the schema:
players run two of the same species with different builds, the roster records
what the player picked, and the schema's job is to not block a team the game
allows. The build difference is not stored and does not need to be, the game
having it is enough. Two costs accepted with it: selection and deselection in
the UI are addressed by slot rather than by pokemon id, and list keys are
slot-based. One catch adopted from review: the seed writes with ON CONFLICT and
never delete-and-reinsert, so running it twice is always safe and live
`team_member` rows never block or cascade. The MikroORM identity map sharing one
Pokemon instance across teams is a code habit (never decorate the entity with
per-team state), no schema change.

**Reordering in place is out on purpose.** Replacing the whole team is how a
team is reordered, and at six slots that is fine. This supersedes, in "PUT
replaces the whole team", the sentence "Partial edits like swapping one slot can
arrive later without breaking this contract", which oversold what the key
permits: slot updates collide with the non-deferrable primary key and the ORM
treats a slot change as a new identity. The nickname tension (a future
per-member column forces PUT to grow from an array of ids to member objects, or
the replace path wipes the column on every edit) is recorded, no action now.

**Concurrency, adopted in full.** The transaction alone leaves the second
concurrent writer with a unique violation surfacing as a 500, which is not what
"one complete winner" promised. The replace handler takes SELECT FOR UPDATE on
the profile row before touching `team_member`, writers serialize per profile,
the later one wins, both receive 2xx. The e2e test asserts exactly this.

**Slot belongs to the server.** Decided: slot is assigned 1 through N from array
position, and a client can never request a specific slot. Gaps are therefore
unreachable through the API. This supersedes, in "Slot gaps", the sentence "a
gap only exists if a client builds one deliberately": the paragraph's tolerance
of gaps covers direct database writes only. A PUT of an empty array clears the
team and that is intended, the UI just does not make an empty submit easy.

**Cap-in-the-key stays, one finding rejected.** The review argued the key
entangles ordering, position uniqueness, and cardinality as three rules that
cannot evolve independently. Rejected: they are one rule, a team is an ordered
roster of at most six slots, the game defines it that way, and if the game's
rule changed the schema should have to change with it. A different cap showing
up as a one-line CHECK migration is the desired place for it to show up.
Adopted from the same finding: the CHECK violation and the slot key conflict
both map to the same 400 in the API error layer, scheduled for the API phase.

**Profile names are unique (added 2026-08-14, API phase).** The create-profile
contract settles the name race in the database, catching the unique violation
and returning 409 rather than check-then-insert. That contract requires a
constraint the base record's schema did not carry, so `profile.name` gained
`unique` as its own migration during the API phase.

**The e2e concurrency test is designed and not built (added 2026-08-14, test
pass, session d6c81573-61fe-4140-b7c0-f6df5e2d795c).** This record promises the
two-concurrent-PUTs test twice, in "PUT replaces the whole team" and in the
concurrency verdict above. The test does not exist and is not planned. The
scaffolded backend e2e package ran on a Jest executor whose dependencies were
never installed, and it was deleted in the test pass rather than converted,
since a supertest-shaped suite against a live database would duplicate what the
unit specs and the live checks already cover at real cost in harness upkeep.
The property itself was exercised live during the API phase: ten rounds of two
concurrent PUTs against a running backend, twenty 2xx responses, zero
interleaved final teams. The design stands as written here for whoever builds
the suite later. The promise language in the two sections above is superseded
from "the e2e suite gets a test" to "the e2e suite would get this test first."

**Sprites are vendored, position reversed.** The rule the environment already
follows is that setup may need the network (docker pulls, pnpm install) and a
running system may not. With the seed data committed and the database rebuilt
from it by migration, hotlinked sprites were the one remaining runtime network
dependency, the failure is silent (a grid of broken images) at demo time, and
the sprite host can change between submission and review with nobody there to
fix it. So the 150 PNGs are downloaded at seed capture time, committed, and
served from the UI's own assets. The path is still computed from the Pokedex
number, now against files this repo controls. This supersedes the derivation
position in "Sprite URLs are derived". Also superseded there: the closing
sentence "the fix is one migration then", which assumed a column that derivation
never created. The real fallback was always the migration that introduces the
column in the first place.

**The UI submits empty teams (added 2026-08-14, correctness pass, session
d6c81573-61fe-4140-b7c0-f6df5e2d795c).** With the save button disabled on an
empty selection, a saved team could never be cleared from the UI, only through
the API directly. Save now submits the selection as it stands, empty included.
This supersedes, in "Slot belongs to the server", the sentence "the UI just
does not make an empty submit easy": the empty PUT clearing the team was
always intended, and the UI now offers it rather than guarding against it.
