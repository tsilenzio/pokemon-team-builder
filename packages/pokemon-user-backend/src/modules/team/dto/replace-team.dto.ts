import { MAX_TEAM_SIZE, ReplaceTeamRequest } from '@interview/pokemon-api-types';
import { ArrayMaxSize, IsArray, IsInt, Min } from 'class-validator';

export class ReplaceTeamDto implements ReplaceTeamRequest {
  // duplicates allowed by design, so no ArrayUnique
  @IsArray()
  @ArrayMaxSize(MAX_TEAM_SIZE)
  @IsInt({ each: true })
  @Min(1, { each: true })
  pokemonIds!: number[];
}
