import { Migration } from '@mikro-orm/migrations';

export class Migration20260827134102 extends Migration {

  override up(): void | Promise<void> {
    this.addSql(`create table "type" (
      "id" smallint not null,
      "name" text not null,
      constraint "type_pkey" primary key ("id"),
      constraint "type_name_unique" unique ("name")
    );`);

    this.addSql(`create table "pokemon_type" (
      "pokemon_id" integer not null references "pokemon" ("id") on delete cascade,
      "slot" smallint not null check ("slot" between 1 and 2),
      "type_id" smallint not null references "type" ("id"),
      constraint "pokemon_type_pkey" primary key ("pokemon_id", "slot")
    );`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "pokemon_type";`);
    this.addSql(`drop table if exists "type";`);
  }

}
