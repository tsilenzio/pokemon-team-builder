import {
  Direction,
  MAX_TEAM_SIZE,
  PokemonDto,
  TYPE_DATA_PROVENANCE,
  formatMultiplier,
} from '@interview/pokemon-api-types';
import { CSSProperties, useMemo } from 'react';

import { buildAnalysis } from './analysis';
import { ABBREVIATION, TYPE_HUE } from './type-chips';
import './matchup.css';

/** Fractions get a size bump so they read at the same weight as a digit. */
function Multiplier({ value }: { value: number }) {
  const text = formatMultiplier(value);
  return value < 1 && value > 0 ? <span className="frac">{text}</span> : <>{text}</>;
}

const DIRECTIONS: { value: Direction; label: string }[] = [
  { value: 'incoming', label: 'Damage taken' },
  { value: 'outgoing', label: 'Damage dealt' },
];

interface MatchupMatrixProps {
  // filled slots only, in slot order, so the same id may appear twice
  team: PokemonDto[];
  direction: Direction;
  onSelectDirection: (direction: Direction) => void;
  /** Slot linked from elsewhere, so a team card and its row light up together. */
  linkedSlot?: number | null;
  onLinkSlot?: (slotIndex: number | null) => void;
}

export function MatchupMatrix({
  team,
  direction,
  onSelectDirection,
  linkedSlot = null,
  onLinkSlot,
}: MatchupMatrixProps) {
  const analysis = useMemo(() => buildAnalysis(team, direction), [team, direction]);

  // Row count follows MAX_TEAM_SIZE rather than a literal, so raising the team
  // size to seven grows the table with it and needs no change here.
  const emptySlots = Array.from(
    { length: Math.max(0, MAX_TEAM_SIZE - team.length) },
    (_, index) => team.length + index + 1
  );

  return (
    <section>
      <h2>Type matchups</h2>

      <div className="matchup-controls">
        <div className="matchup-direction" role="group" aria-label="Direction">
          {DIRECTIONS.map((entry) => (
            <button
              key={entry.value}
              type="button"
              aria-pressed={entry.value === direction}
              onClick={() => onSelectDirection(entry.value)}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <p className="matchup-note">
          {direction === 'incoming' ? (
            <>
              A member&apos;s two types multiply together, which is what produces 4x
              and 0.25x. A 0 is an immunity and survives the arithmetic.
            </>
          ) : (
            <>
              <strong>Estimated.</strong> Each member is assumed to attack with its
              own types, taking the better of the two. The capture holds no move
              data. A 0 here is a wall rather than an immunity.
            </>
          )}
        </p>
      </div>

      {team.length === 0 ? (
        <p className="matchup-empty">Add a Pokemon to the team to see matchups.</p>
      ) : (
        <div className="matchup-scroll">
          <table className="matchup-matrix">
            <thead>
              <tr>
                <th scope="col">
                  <span className="visually-hidden">Slot</span>
                </th>
                {analysis.rows.map((row) => (
                  <th key={row.type} scope="col" title={row.type}>
                    <span
                      className="type-chip"
                      style={{ '--tc': TYPE_HUE[row.type] } as CSSProperties}
                    >
                      {ABBREVIATION[row.type]}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {team.map((member, slotIndex) => (
                // the same pokemon id can hold two slots (decision record 0001),
                // so the slot index is the stable key
                <tr
                  // eslint-disable-next-line @eslint-react/no-array-index-key
                  key={`slot-${slotIndex}`}
                  className={slotIndex === linkedSlot ? 'is-linked' : undefined}
                  onPointerEnter={() => onLinkSlot?.(slotIndex)}
                  onPointerLeave={() => onLinkSlot?.(null)}
                >
                  <th scope="row">{member.name}</th>
                  {analysis.rows.map((row) => {
                    const cell = row.cells[slotIndex];
                    return (
                      <td key={row.type} className={`tier-${cell.tier}`}>
                        <Multiplier value={cell.multiplier} />
                      </td>
                    );
                  })}
                </tr>
              ))}
              {emptySlots.map((slot) => (
                <tr key={`empty-${slot}`} className="slot-empty">
                  <th scope="row">Slot {slot}</th>
                  {analysis.rows.map((row) => (
                    <td key={row.type}>&middot;</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="matchup-note">
        Chart and typings captured from {TYPE_DATA_PROVENANCE.source} on{' '}
        {TYPE_DATA_PROVENANCE.capturedAt.slice(0, 10)}.
      </p>
    </section>
  );
}
