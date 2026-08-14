import { MAX_TEAM_SIZE, ReplaceTeamRequest } from '@interview/pokemon-api-types';
import { ArrayMaxSize, IsArray, IsInt, Max, Min } from 'class-validator';

export class ReplaceTeamDto implements ReplaceTeamRequest {
  // duplicates allowed by design, so no ArrayUnique. Bounds match the seed
  // exactly, an id past 150 would otherwise ride to the database and overflow
  @IsArray()
  @ArrayMaxSize(MAX_TEAM_SIZE)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(150, { each: true })
  pokemonIds!: number[];
}
