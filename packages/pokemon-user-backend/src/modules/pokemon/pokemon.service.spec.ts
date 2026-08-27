import { Collection, EntityManager } from '@mikro-orm/core';
import { describe, expect, it, vi } from 'vitest';

import { ElementalType } from '../database/entities/elemental-type.entity';
import { PokemonType } from '../database/entities/pokemon-type.entity';
import { Pokemon } from '../database/entities/pokemon.entity';
import { toPokemonDto } from './pokemon.mapper';
import { PokemonService } from './pokemon.service';

const withTypes = (id: number, name: string, types: string[]): Pokemon => {
  const pokemon = new Pokemon();
  pokemon.id = id;
  pokemon.name = name;
  // constructed rather than set, because set goes through an EntityManager
  pokemon.types = new Collection<PokemonType>(
    pokemon,
    types.map((typeName, index) => {
      const row = new PokemonType();
      row.pokemon = pokemon;
      row.slot = index + 1;
      row.type = Object.assign(new ElementalType(), {
        id: index + 1,
        name: typeName,
      });
      return row;
    })
  );
  return pokemon;
};

describe('PokemonService', () => {
  it('lists pokemon ordered by pokedex number, with typings loaded', async () => {
    const rows = [
      { id: 1, name: 'bulbasaur' },
      { id: 2, name: 'ivysaur' },
    ];
    const em = { find: vi.fn().mockResolvedValue(rows) };
    const service = new PokemonService(em as unknown as EntityManager);

    await expect(service.findAll()).resolves.toEqual(rows);
    expect(em.find).toHaveBeenCalledWith(
      Pokemon,
      {},
      { orderBy: { id: 'asc' }, populate: ['types.type'] }
    );
  });
});

describe('toPokemonDto', () => {
  it('maps id and name, and reads types off the pivot rows', () => {
    expect(toPokemonDto(withTypes(25, 'pikachu', ['electric']))).toEqual({
      id: 25,
      name: 'pikachu',
      types: ['electric'],
    });
  });

  it('keeps a dual type in slot order', () => {
    expect(toPokemonDto(withTypes(1, 'bulbasaur', ['grass', 'poison']))).toEqual({
      id: 1,
      name: 'bulbasaur',
      types: ['grass', 'poison'],
    });
  });
});
