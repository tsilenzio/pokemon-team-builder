import { EntityManager } from '@mikro-orm/core';
import { describe, expect, it, vi } from 'vitest';

import { Pokemon } from '../database/entities/pokemon.entity';
import { toPokemonDto } from './pokemon.mapper';
import { PokemonService } from './pokemon.service';

describe('PokemonService', () => {
  it('lists pokemon ordered by pokedex number', async () => {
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
      { orderBy: { id: 'asc' } }
    );
  });
});

describe('toPokemonDto', () => {
  it('maps only id and name', () => {
    const entity = { id: 25, name: 'pikachu', extra: 'never' } as unknown as Pokemon;
    expect(toPokemonDto(entity)).toEqual({ id: 25, name: 'pikachu' });
  });
});
