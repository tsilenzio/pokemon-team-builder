import { EntityManager } from '@mikro-orm/core';
import { Inject, Injectable } from '@nestjs/common';

import { Pokemon } from '../database/entities/pokemon.entity';

@Injectable()
export class PokemonService {
  constructor(@Inject(EntityManager) private readonly em: EntityManager) {}

  findAll(): Promise<Pokemon[]> {
    return this.em.find(
      Pokemon,
      {},
      { orderBy: { id: 'asc' }, populate: ['types.type'] }
    );
  }
}
