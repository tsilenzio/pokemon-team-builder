import { Module } from '@nestjs/common';
import { DbModule } from '../database/db.module.js';
import { HealthModule } from '../health/health.module.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { ProfileModule } from '../profile/profile.module.js';
import { TeamModule } from '../team/team.module.js';

@Module({
  imports: [DbModule, HealthModule, PokemonModule, ProfileModule, TeamModule],
})
export class AppModule {}
