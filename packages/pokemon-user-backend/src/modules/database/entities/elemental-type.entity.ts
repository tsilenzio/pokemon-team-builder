import { Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';

@Entity({ tableName: 'type' })
export class ElementalType {
  // PokeAPI's own type id, carried over by the capture so a re-seed lands the
  // same eighteen rows on the same keys
  @PrimaryKey({ type: 'smallint', autoincrement: false })
  id!: number;

  @Property({ type: 'text', unique: true })
  name!: string;
}
