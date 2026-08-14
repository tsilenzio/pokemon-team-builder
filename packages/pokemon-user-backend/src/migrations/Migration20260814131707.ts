import { Migration } from '@mikro-orm/migrations';
import { FIRST_150_POKEMON } from '../seed/first-150-pokemon';

export class Migration20260814131707 extends Migration {

  override up(): void | Promise<void> {
    const values = FIRST_150_POKEMON
      .map((p) => `(${p.id}, '${p.name.replace(/'/g, "''")}')`)
      .join(', ');
    // upsert so a dirty database with pokemon rows already present stays safe
    this.addSql(`insert into "pokemon" ("id", "name") values ${values}
      on conflict ("id") do update set "name" = excluded."name";`);
  }

  override down(): void | Promise<void> {
    this.addSql(`delete from "pokemon" where "id" between 1 and 150;`);
  }

}
