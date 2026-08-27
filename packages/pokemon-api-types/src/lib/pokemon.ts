import type { TypeName } from './effectiveness';

export interface PokemonDto {
  // National Pokedex number, also the sprite filename
  id: number;
  name: string;
  // One or two, in slot order. Sourced from the captured type artifact rather
  // than from the pokemon table, which holds id and name only.
  types: TypeName[];
}
