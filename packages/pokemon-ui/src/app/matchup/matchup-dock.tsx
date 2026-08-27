import {
  Direction,
  MAX_TEAM_SIZE,
  PokemonDto,
  TypeName,
  formatMultiplierDecimal,
} from '@interview/pokemon-api-types';
import { useEffect } from 'react';

import { Delta, Improvement, Overlap, deltaFor } from './delta';
import './matchup.css';

const LIST_LIMIT = 6;

function TypeList({ types }: { types: TypeName[] }) {
  const shown = types.slice(0, LIST_LIMIT);
  return (
    <span>
      {shown.join(', ')}
      {types.length > LIST_LIMIT ? ` +${types.length - LIST_LIMIT} more` : ''}
    </span>
  );
}

/* Depth two is the candidate becoming a backup for coverage that rested on one
   member, which is worth having. Past that a slot is going on something the
   team already answers, so the count warns and then objects. */
const depthClass = (depth: number) =>
  depth >= 4 ? 'dock-mult-bad' : depth === 3 ? 'dock-mult-warn' : 'dock-mult';

function OverlapList({ overlaps }: { overlaps: Overlap[] }) {
  const shown = overlaps.slice(0, LIST_LIMIT);
  return (
    <span>
      {shown.map((entry, index) => (
        <span key={entry.type}>
          {index > 0 ? ', ' : ''}
          {entry.type}
          {/* a count of one says nothing, so only overlaps carry a number */}
          {entry.depth > 1 && (
            <span className={depthClass(entry.depth)}>x{entry.depth}</span>
          )}
        </span>
      ))}
      {overlaps.length > LIST_LIMIT ? ` +${overlaps.length - LIST_LIMIT} more` : ''}
    </span>
  );
}

/* An improvement to a value the team already held, shown as the move itself so
   a deeper resistance is legible as a change rather than a bare number. */
function ImprovementList({ improvements }: { improvements: Improvement[] }) {
  const shown = improvements.slice(0, LIST_LIMIT);
  return (
    <span>
      {shown.map((entry, index) => (
        <span key={entry.type}>
          {index > 0 ? ', ' : ''}
          {entry.type}
          <span className="dock-step">
            {Number.isFinite(entry.from) ? formatMultiplierDecimal(entry.from) : '-'}
            {'\u2192'}
            {formatMultiplierDecimal(entry.to)}
          </span>
        </span>
      ))}
      {improvements.length > LIST_LIMIT
        ? ` +${improvements.length - LIST_LIMIT} more`
        : ''}
    </span>
  );
}

function DeltaColumn({ delta }: { delta: Delta }) {
  return (
    <div className="dock-col">
      <h4>{delta.direction === 'incoming' ? 'Damage taken' : 'Damage dealt'}</h4>
      <ul>
        <li className={delta.closes.length ? undefined : 'dock-quiet'}>
          <span
            className={`dock-tag ${
              delta.closes.length ? 'tier-strong' : 'dock-tag-muted'
            }`}
          >
            closes
          </span>
          {delta.closes.length ? (
            <TypeList types={delta.closes} />
          ) : (
            <span>nothing the team was missing</span>
          )}
        </li>
        {delta.deepens.length > 0 && (
          <li>
            <span className="dock-tag tier-mild">deepens</span>
            <ImprovementList improvements={delta.deepens} />
          </li>
        )}
        {delta.second.length > 0 && (
          <li>
            <span
              className={`dock-tag ${
                delta.direction === 'incoming' ? 'tier-poor' : 'dock-tag-muted'
              }`}
            >
              {delta.secondLabel}
            </span>
            <OverlapList overlaps={delta.second} />
          </li>
        )}
        <li className="dock-quiet">no change on {delta.unchanged} of 18 types</li>
      </ul>
    </div>
  );
}

const BOTH: Direction[] = ['incoming', 'outgoing'];

interface MatchupDockProps {
  // filled slots only, in slot order
  team: PokemonDto[];
  candidate: PokemonDto | null;
}

/**
 * A bar pinned to the bottom carrying both directions at once, which is the one
 * thing the direction toggle cannot show. The page reserves the bar's height
 * rather than overlaying it, so the last row of the picker and the footer can
 * still be scrolled into view. The height is held whether or not a card is
 * pointed at, so nothing reflows as the pointer moves.
 */
export function MatchupDock({ team, candidate }: MatchupDockProps) {
  useEffect(() => {
    document.body.classList.add('dock-armed');
    return () => document.body.classList.remove('dock-armed');
  }, []);

  const slot =
    team.length >= MAX_TEAM_SIZE
      ? 'team is full, this would need a swap'
      : `into slot ${team.length + 1}`;

  return (
    <aside className="dock" aria-live="polite">
      <div className="dock-inner">
        {candidate ? (
          <>
            <p className="dock-head">
              <strong>{candidate.name}</strong>
              <em>{slot}</em>
            </p>
            <div className="dock-cols">
              {BOTH.map((direction) => (
                <DeltaColumn
                  key={direction}
                  delta={deltaFor(team, candidate, direction)}
                />
              ))}
            </div>
          </>
        ) : (
          <p className="dock-idle">
            Point at a Pokemon to see what adding it would change, both directions at
            once. Damage dealt is estimated, since each member is assumed to attack with
            its own types.
          </p>
        )}
      </div>
    </aside>
  );
}
