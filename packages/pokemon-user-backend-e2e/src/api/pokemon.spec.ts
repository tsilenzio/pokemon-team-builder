import axios, { AxiosResponse } from 'axios';
import { PokemonDto } from '@interview/pokemon-api-types';

import { expectExactKeys } from '../support/assertions';

// A new DTO field stops compiling here rather than escaping the assertion
const POKEMON_KEYS: Record<keyof PokemonDto, true> = {
  id: true,
  name: true,
  types: true,
};

describe('GET /api/pokemon', () => {
  let listed: PokemonDto[];

  beforeAll(async () => {
    const res: AxiosResponse<PokemonDto[]> = await axios.get('/api/pokemon');

    expect(res.status).toBe(200);
    listed = res.data;
  });

  it('returns a non-empty list', () => {
    // Deliberately loose. Any fixed count breaks when the seed grows, whether
    // that is a batch migration or an automatic import of new PokeAPI entries.
    expect(listed.length).toBeGreaterThan(0);
  });

  it('returns exactly the PokemonDto keys, nothing missing or extra', () => {
    expectExactKeys(listed, POKEMON_KEYS);
  });

  it('returns all pokemon with expected values', () => {
    expect(listed.length).toBeGreaterThan(0);

    for (const { id, name } of listed) {
      expect(id).toBeTypeOf('number');
      expect(name).toBeTypeOf('string');
      expect(name).not.toBe('');
    }
  });

  it('returns all pokemon in ascending order', () => {
    expect(listed.length).toBeGreaterThan(0);

    let lastId: number | null = null;
    for (const { id } of listed) {
      if (lastId !== null) {
        expect(id).toBeGreaterThan(lastId);
      }

      lastId = id;
    }
  });
});
