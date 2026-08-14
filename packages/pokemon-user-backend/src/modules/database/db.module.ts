import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { Pokemon } from './entities/pokemon.entity.js';
import { Profile } from './entities/profile.entity.js';
import { TeamMember } from './entities/team-member.entity.js';

@Module({
  imports: [
    MikroOrmModule.forRoot({
      driver: PostgreSqlDriver,
      host: process.env['DB_HOST'] ?? 'localhost',
      port: parseInt(process.env['DB_PORT'] ?? '5432', 10),
      user: process.env['DB_USERNAME'] ?? 'admin',
      password: process.env['DB_PASSWORD'] ?? 'admin',
      dbName: process.env['DB_NAME'] ?? 'pokemon',
      entities: [Profile, Pokemon, TeamMember],
      autoLoadEntities: true,
    }),
  ],
})
export class DbModule {}
