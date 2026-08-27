import {
  Direction,
  PokemonDto,
  Tier,
  TypeName,
  formatMultiplier,
} from '@interview/pokemon-api-types';

import { buildAnalysis } from './analysis';
import './matchup.css';

/**
 * Three counts and the one notable matchup, sized to fit a team card. The
 * toggle swaps what the three mean rather than adding a fourth, which is the
 * cost of putting the answer inside the card instead of in a table.
 */
interface Group {
  tier: Tier;
  covers: readonly Tier[];
  caption: string;
}

const GROUPS: Record<Direction, readonly Group[]> = {
  incoming: [
    { tier: 'critical', covers: ['poor', 'critical'], caption: 'weak to' },
    { tier: 'mild', covers: ['strong', 'mild'], caption: 'resists' },
    { tier: 'ideal', covers: ['ideal'], caption: 'immune to' },
  ],
  outgoing: [
    { tier: 'strong', covers: ['strong'], caption: 'strong against' },
    { tier: 'poor', covers: ['poor'], caption: 'resisted by' },
    { tier: 'critical', covers: ['critical'], caption: 'walled by' },
  ],
};

export function SlotBadge({
  member,
  direction,
}: {
  member: PokemonDto;
  direction: Direction;
}) {
  // one member on its own, so the counts describe that slot and nothing else
  const analysis = buildAnalysis([member], direction);
  const cells = analysis.rows.map((row) => ({ type: row.type, cell: row.cells[0] }));

  let notable: { type: TypeName; multiplier: number } | undefined;
  for (const { type, cell } of cells) {
    const better =
      !notable ||
      (direction === 'incoming'
        ? cell.multiplier > notable.multiplier
        : cell.multiplier < notable.multiplier);
    if (better) notable = { type, multiplier: cell.multiplier };
  }

  return (
    <span className="slot-badge">
      <span className="slot-badge-counts">
        {GROUPS[direction].map((group) => {
          const count = cells.filter((entry) =>
            group.covers.includes(entry.cell.tier)
          ).length;
          return (
            <b
              key={group.caption}
              className={`tier-${group.tier}`}
              title={`${group.caption} ${count} of ${cells.length} types`}
            >
              {count}
            </b>
          );
        })}
      </span>
      <span className="slot-badge-notable">
        {notable && notable.multiplier !== 1
          ? `${notable.type} ${formatMultiplier(notable.multiplier)}x`
          : 'no extremes'}
      </span>
    </span>
  );
}

export function SlotBadgeLegend({ direction }: { direction: Direction }) {
  return (
    <p className="slot-badge-legend">
      {GROUPS[direction].map((group) => (
        <span key={group.caption} className={`tier-${group.tier}`}>
          {group.caption}
        </span>
      ))}
      <span className="slot-badge-legend-tail">counted out of 18 types</span>
    </p>
  );
}
