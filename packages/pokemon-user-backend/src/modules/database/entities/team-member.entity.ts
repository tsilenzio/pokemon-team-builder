import { PrimaryKeyProp } from '@mikro-orm/core';
import { Entity, ManyToOne, PrimaryKey } from '@mikro-orm/decorators/legacy';

import { Pokemon } from './pokemon.entity';
import { Profile } from './profile.entity';

@Entity()
export class TeamMember {
  @ManyToOne(() => Profile, { primary: true, deleteRule: 'cascade' })
  profile!: Profile;

  // the db CHECK bounds slot to 1..6; the write path assigns it from array position
  @PrimaryKey({ type: 'smallint' })
  slot!: number;

  @ManyToOne(() => Pokemon)
  pokemon!: Pokemon;

  [PrimaryKeyProp]?: ['profile', 'slot'];
}
