import { TYPE_NAMES, typesFor } from '@interview/pokemon-api-types';
import { describe, expect, it, vi } from 'vitest';

import { Execute, seedTypeData } from './type-data';

const runAgainst = (ids: number[]) => {
  const calls: { sql: string; params?: unknown[] }[] = [];
  const execute = vi.fn(async (sql: string, params?: unknown[]) => {
    calls.push({ sql, params });
    return sql.startsWith('select') ? ids.map((id) => ({ id })) : undefined;
  }) as unknown as Execute;
  return { calls, execute };
};

const sqlStartingWith = (
  calls: { sql: string; params?: unknown[] }[],
  prefix: string
) => calls.find((call) => call.sql.trimStart().startsWith(prefix));

describe('seedTypeData', () => {
  it('upserts every captured type on its own id', async () => {
    const { calls, execute } = runAgainst([]);

    const counts = await seedTypeData(execute);

    expect(counts.types).toBe(TYPE_NAMES.length);
    const insert = sqlStartingWith(calls, 'insert into "type"');
    expect(insert?.params).toHaveLength(TYPE_NAMES.length * 2);
    expect(insert?.params?.slice(0, 2)).toEqual([1, TYPE_NAMES[0]]);
    expect(insert?.sql).toContain('on conflict ("id") do update');
  });

  it('assigns typings only to pokemon the database already holds', async () => {
    const { calls, execute } = runAgainst([1, 4]);

    const counts = await seedTypeData(execute);

    const expected = typesFor(1).length + typesFor(4).length;
    expect(counts.assignments).toBe(expected);
    const insert = sqlStartingWith(calls, 'insert into "pokemon_type"');
    expect(insert?.params).toHaveLength(expected * 3);
    // bulbasaur is grass then poison, so slot order survives the round trip
    expect(insert?.params?.slice(0, 6)).toEqual([
      1,
      1,
      TYPE_NAMES.indexOf('grass') + 1,
      1,
      2,
      TYPE_NAMES.indexOf('poison') + 1,
    ]);
  });

  it('prunes a slot the capture no longer lists', async () => {
    const { calls, execute } = runAgainst([25]);

    await seedTypeData(execute);

    // pikachu is single typed, so the delete has to leave slot 1 and take the rest
    const remove = sqlStartingWith(calls, 'delete from "pokemon_type" where');
    expect(remove?.params).toEqual([25, 1]);
  });

  it('clears every typing when no pokemon are seeded', async () => {
    const { calls, execute } = runAgainst([]);

    const counts = await seedTypeData(execute);

    expect(counts.assignments).toBe(0);
    expect(sqlStartingWith(calls, 'delete from "pokemon_type"')?.params).toBeUndefined();
  });
});
