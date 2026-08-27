import { TYPE_NAMES, typesFor } from '@interview/pokemon-api-types';

/**
 * Runs a statement and returns whatever rows it produced. A migration and a
 * standalone script both have one of these, which is the whole reason this
 * function takes it rather than an EntityManager.
 */
export type Execute = (sql: string, params?: unknown[]) => Promise<unknown>;

export interface TypeSeedCounts {
  types: number;
  assignments: number;
}

/**
 * Loads the captured typings into the `type` and `pokemon_type` tables, for
 * whichever pokemon are already seeded.
 *
 * Written to be re-run. `pnpm capture:types` rewrites the artifact and
 * `pnpm seed:types` brings an existing database up to it, so a fresh capture
 * never means editing a migration that has already shipped.
 */
export async function seedTypeData(execute: Execute): Promise<TypeSeedCounts> {
  const typeIds = new Map(TYPE_NAMES.map((name, index) => [name, index + 1]));

  const types = [...typeIds].map(([name, id]) => ({ id, name }));
  await execute(
    `insert into "type" ("id", "name") values ${types.map(() => '(?, ?)').join(', ')}
      on conflict ("id") do update set "name" = excluded."name"`,
    types.flatMap((row) => [row.id, row.name])
  );

  // pokemon_type points at pokemon, so the rows that already exist decide what
  // can be assigned. Reading them keeps this in step with the pokemon seed
  // without either one naming the other.
  const seeded = (await execute(
    `select "id" from "pokemon" order by "id"`
  )) as { id: number }[];

  const assignments = seeded.flatMap(({ id }) =>
    typesFor(id).map((name, index) => [id, index + 1, typeIds.get(name)])
  );

  if (!assignments.length) {
    await execute(`delete from "pokemon_type"`);
    return { types: types.length, assignments: 0 };
  }

  await execute(
    `insert into "pokemon_type" ("pokemon_id", "slot", "type_id")
       values ${assignments.map(() => '(?, ?, ?)').join(', ')}
      on conflict ("pokemon_id", "slot") do update set "type_id" = excluded."type_id"`,
    assignments.flat()
  );

  // A pokemon that loses its second type in a later capture would otherwise keep
  // the stale slot, which is the one way an upsert on its own fails to converge.
  await execute(
    `delete from "pokemon_type" where ("pokemon_id", "slot") not in (${assignments
      .map(() => '(?, ?)')
      .join(', ')})`,
    assignments.flatMap(([id, slot]) => [id, slot])
  );

  return { types: types.length, assignments: assignments.length };
}
