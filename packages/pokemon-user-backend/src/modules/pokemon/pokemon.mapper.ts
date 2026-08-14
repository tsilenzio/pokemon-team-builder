import { PokemonDto } from '@interview/pokemon-api-types';

import { Pokemon } from '../database/entities/pokemon.entity';

export function toPokemonDto(pokemon: Pokemon): PokemonDto {
  return { id: pokemon.id, name: pokemon.name };
}
