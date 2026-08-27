import { Collection } from '@mikro-orm/core';
import {
  Entity,
  OneToMany,
  PrimaryKey,
  Property,
} from '@mikro-orm/decorators/legacy';

import { PokemonType } from './pokemon-type.entity';

@Entity()
export class Pokemon {
  // National Pokedex number, assigned by the seed, never by the database
  @PrimaryKey({ type: 'integer', autoincrement: false })
  id!: number;

  @Property({ type: 'text' })
  name!: string;

  // One or two rows, ordered so the DTO reports them in the slot order the
  // capture recorded
  @OneToMany(() => PokemonType, 'pokemon', {
    orderBy: { slot: 'asc' },
  })
  types = new Collection<PokemonType>(this);
}
