import { TeamDto } from '@interview/pokemon-api-types';

import { TeamMember } from '../database/entities/team-member.entity';

// members arrive in slot order, so array position round-trips the team order
export function toTeamDto(members: TeamMember[]): TeamDto {
  return { pokemonIds: members.map((member) => member.pokemon.id) };
}
