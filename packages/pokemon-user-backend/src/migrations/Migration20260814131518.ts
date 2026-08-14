import { Migration } from '@mikro-orm/migrations';

export class Migration20260814131518 extends Migration {

  override up(): void | Promise<void> {
    // defensive: the scaffold shipped a migration for this table that never ran clean,
    // so a dirty database may or may not have it
    this.addSql(`drop table if exists "some_entity" cascade;`);

    this.addSql(`create table "profile" (
      "id" uuid not null default gen_random_uuid(),
      "name" text not null,
      constraint "profile_pkey" primary key ("id")
    );`);

    this.addSql(`create table "pokemon" (
      "id" integer not null,
      "name" text not null,
      constraint "pokemon_pkey" primary key ("id")
    );`);

    this.addSql(`create table "team_member" (
      "profile_id" uuid not null references "profile" ("id") on delete cascade,
      "slot" smallint not null check ("slot" between 1 and 6),
      "pokemon_id" integer not null references "pokemon" ("id"),
      constraint "team_member_pkey" primary key ("profile_id", "slot")
    );`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "team_member";`);
    this.addSql(`drop table if exists "pokemon";`);
    this.addSql(`drop table if exists "profile";`);
  }

}
