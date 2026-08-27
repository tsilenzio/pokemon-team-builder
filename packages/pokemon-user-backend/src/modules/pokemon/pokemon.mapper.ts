import { PokemonDto, TypeName } from '@interview/pokemon-api-types';

import { Pokemon } from '../database/entities/pokemon.entity';

// Typings come off the pokemon_type rows the seeder loaded from the capture, so
// the caller has to populate them. An unpopulated collection reads as empty.
export function toPokemonDto(pokemon: Pokemon): PokemonDto {
  return {
    id: pokemon.id,
    name: pokemon.name,
    types: pokemon.types.getItems().map((row) => row.type.name as TypeName),
  };
}
