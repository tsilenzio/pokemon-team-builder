import { Migration } from '@mikro-orm/migrations';

import { seedTypeData } from '../seed/type-data';

export class Migration20260827134613 extends Migration {

  override async up(): Promise<void> {
    // the same function pnpm seed:types calls, so a fresh database and a
    // re-captured one both end up at the artifact that is committed
    await seedTypeData((sql, params) => this.execute(sql, params));
  }

  override down(): void | Promise<void> {
    this.addSql(`delete from "pokemon_type";`);
    this.addSql(`delete from "type";`);
  }

}
