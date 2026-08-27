import { join } from 'path';
import { UnderscoreNamingStrategy } from '@mikro-orm/core';
import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';
import { Migrator } from '@mikro-orm/migrations';
import { defineConfig } from '@mikro-orm/postgresql';
import { ElementalType } from './src/modules/database/entities/elemental-type.entity';
import { Pokemon } from './src/modules/database/entities/pokemon.entity';
import { PokemonType } from './src/modules/database/entities/pokemon-type.entity';
import { Profile } from './src/modules/database/entities/profile.entity';
import { TeamMember } from './src/modules/database/entities/team-member.entity';

export default defineConfig({
  host: process.env['DB_HOST'] ?? 'localhost',
  port: parseInt(process.env['DB_PORT'] ?? '5432', 10),
  user: process.env['DB_USERNAME'] ?? 'admin',
  password: process.env['DB_PASSWORD'] ?? 'admin',
  dbName: process.env['DB_NAME'] ?? 'pokemon',

  // the migration CLI reads this list and never autoloads, so a new entity that
  // is missing here works at runtime and stays invisible to migration:create
  entities: [Profile, Pokemon, TeamMember, ElementalType, PokemonType],
  metadataProvider: ReflectMetadataProvider,
  namingStrategy: UnderscoreNamingStrategy,

  extensions: [Migrator],

  migrations: {
    path: join(__dirname, 'src/migrations'),
    tableName: 'mikro_orm_migrations',
    transactional: true,
    allOrNothing: true,
    snapshot: false,
  },

  debug: process.env['DB_DEBUG'] === 'true',
});
