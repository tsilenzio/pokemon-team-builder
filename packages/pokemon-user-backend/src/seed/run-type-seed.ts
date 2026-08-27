import { MikroORM } from '@mikro-orm/postgresql';

import config from '../../mikro-orm.config';
import { seedTypeData } from './type-data';

/**
 * Brings an existing database up to the committed capture. The migration runs
 * the same function on a fresh one, so this is what a re-capture needs and
 * nothing else does.
 */
async function main(): Promise<void> {
  const orm = await MikroORM.init(config);
  try {
    const connection = orm.em.getConnection();
    const counts = await seedTypeData((sql, params) =>
      connection.execute(sql, params)
    );
    process.stdout.write(
      `seeded ${counts.types} types and ${counts.assignments} typings\n`
    );
  } finally {
    await orm.close();
  }
}

main().catch((error) => {
  process.stderr.write(`${error instanceof Error ? error.message : error}\n`);
  process.exitCode = 1;
});
