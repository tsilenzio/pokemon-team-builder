import { Module } from '@nestjs/common';
import { DbModule } from '../database/db.module.js';
import { HealthController } from '../health/health.controller.js';
import { PokemonModule } from '../pokemon/pokemon.module.js';
import { ProfileModule } from '../profile/profile.module.js';
import { TeamModule } from '../team/team.module.js';

@Module({
  imports: [DbModule, PokemonModule, ProfileModule, TeamModule],
  controllers: [HealthController],
})
export class AppModule {}
