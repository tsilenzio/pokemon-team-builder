import { PrimaryKeyProp, type Rel } from '@mikro-orm/core';
import { Entity, ManyToOne, PrimaryKey } from '@mikro-orm/decorators/legacy';

import { ElementalType } from './elemental-type.entity';
import { Pokemon } from './pokemon.entity';

@Entity()
export class PokemonType {
  // Rel keeps the emitted design:type off Pokemon, which is what stops the
  // import cycle between these two files from tripping the migration CLI
  @ManyToOne(() => Pokemon, { primary: true, deleteRule: 'cascade' })
  pokemon!: Rel<Pokemon>;

  // the db CHECK bounds slot to 1..2, which is how many types a pokemon has
  @PrimaryKey({ type: 'smallint' })
  slot!: number;

  @ManyToOne(() => ElementalType)
  type!: ElementalType;

  [PrimaryKeyProp]?: ['pokemon', 'slot'];
}
