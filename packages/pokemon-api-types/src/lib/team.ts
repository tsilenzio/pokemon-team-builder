export const MAX_TEAM_SIZE = 6;

// Slot is server-assigned from array position, so the array order is the team
// order, round-tripped verbatim. Duplicate ids are allowed by design.
export interface TeamDto {
  pokemonIds: number[];
}

export interface ReplaceTeamRequest {
  pokemonIds: number[];
}
