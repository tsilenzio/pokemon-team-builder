import { Migration } from '@mikro-orm/migrations';

export class Migration20260814140520 extends Migration {

  override up(): void | Promise<void> {
    this.addSql(`alter table "profile" add constraint "profile_name_unique" unique ("name");`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "profile" drop constraint "profile_name_unique";`);
  }

}
