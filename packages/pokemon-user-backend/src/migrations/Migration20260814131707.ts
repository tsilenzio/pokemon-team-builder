import { Migration } from '@mikro-orm/migrations';
import { FIRST_150_POKEMON } from '../seed/first-150-pokemon';

export class Migration20260814131707 extends Migration {

  override async up(): Promise<void> {
    // upsert so a dirty database with pokemon rows already present stays safe
    const placeholders = FIRST_150_POKEMON.map(() => '(?, ?)').join(', ');
    await this.execute(
      `insert into "pokemon" ("id", "name") values ${placeholders}
        on conflict ("id") do update set "name" = excluded."name"`,
      FIRST_150_POKEMON.flatMap((p) => [p.id, p.name])
    );
  }

  override down(): void | Promise<void> {
    this.addSql(`delete from "pokemon" where "id" between 1 and 150;`);
  }

}
