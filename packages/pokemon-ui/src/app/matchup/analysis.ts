import {
  Direction,
  PokemonDto,
  TYPE_DISPLAY_ORDER,
  Tier,
  TypeName,
  answers,
  multiplierFor,
  tierFor,
} from '@interview/pokemon-api-types';

export interface Cell {
  multiplier: number;
  tier: Tier;
}

export interface TypeRow {
  type: TypeName;
  /** One per filled slot, in slot order. Empty slots are not represented. */
  cells: Cell[];
  /** Members that answer this type at all, under the shared threshold. */
  covering: number;
  /** Worst cell for the reader, which is the highest multiplier incoming and
   *  the lowest outgoing. Undefined for an empty team. */
  extreme?: Cell;
}

export interface Fragility {
  type: TypeName;
  member: PokemonDto;
  multiplier: number;
}

/**
 * Everything a view is given, computed once per render and shared by all of
 * them. Views read this and never recompute, which is what keeps six different
 * treatments from quietly disagreeing about the same team.
 */
export interface Analysis {
  direction: Direction;
  /** Filled slots only, in slot order. May contain the same id twice. */
  team: PokemonDto[];
  rows: TypeRow[];
  rowFor(type: TypeName): TypeRow;
  cellFor(type: TypeName, slotIndex: number): Cell | undefined;
  /** Every type against one member, for views that render per slot. */
  cellsForMember(slotIndex: number): Map<TypeName, Cell>;
  /** Types no member answers. */
  gaps: TypeName[];
  /** Types exactly one member answers, so dropping that slot opens a gap. */
  fragile: Fragility[];
}

export function buildAnalysis(team: PokemonDto[], direction: Direction): Analysis {
  const rows: TypeRow[] = TYPE_DISPLAY_ORDER.map((type) => {
    const cells = team.map((member) => {
      // A member whose typing is absent reads as neutral everywhere rather than
      // taking the panel down. An older API build is the way that happens.
      const multiplier = multiplierFor(type, member.types ?? [], direction);
      return { multiplier, tier: tierFor(multiplier, direction) };
    });
    const covering = cells.filter((cell) => answers(cell.multiplier, direction)).length;
    const extreme = cells.length
      ? cells.reduce((worst, cell) =>
          direction === 'incoming'
            ? cell.multiplier > worst.multiplier
              ? cell
              : worst
            : cell.multiplier < worst.multiplier
              ? cell
              : worst
        )
      : undefined;
    return { type, cells, covering, extreme };
  });

  const byType = new Map(rows.map((row) => [row.type, row]));
  const gaps: TypeName[] = [];
  const fragile: Fragility[] = [];

  if (team.length) {
    for (const row of rows) {
      if (row.covering === 0) {
        gaps.push(row.type);
        continue;
      }
      if (row.covering === 1) {
        const index = row.cells.findIndex((cell) => answers(cell.multiplier, direction));
        fragile.push({
          type: row.type,
          member: team[index],
          multiplier: row.cells[index].multiplier,
        });
      }
    }
  }

  return {
    direction,
    team,
    rows,
    rowFor: (type) => byType.get(type) as TypeRow,
    cellFor: (type, slotIndex) => byType.get(type)?.cells[slotIndex],
    cellsForMember: (slotIndex) =>
      new Map(rows.map((row) => [row.type, row.cells[slotIndex]])),
    gaps,
    fragile,
  };
}
