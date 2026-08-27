import { TypeName } from '@interview/pokemon-api-types';
import { CSSProperties } from 'react';

import './matchup.css';

/** Three letters keeps a dual type inside a 7rem card without wrapping. */
export const ABBREVIATION: Record<TypeName, string> = {
  normal: 'NOR', fire: 'FIR', water: 'WAT', electric: 'ELE', grass: 'GRA',
  ice: 'ICE', fighting: 'FGT', poison: 'POI', ground: 'GRD', flying: 'FLY',
  psychic: 'PSY', bug: 'BUG', rock: 'ROC', ghost: 'GHO', dragon: 'DRA',
  dark: 'DRK', steel: 'STE', fairy: 'FAI',
};

/**
 * One saturated hue per type. The chip mixes it toward transparent for the fill
 * and the border, so a chip composites against whatever ground it sits on and
 * the two stay provably the same colour. Storing the pre-mixed pastels instead
 * would mean a second set by hand for every ground the app ever has.
 */
export const TYPE_HUE: Record<TypeName, string> = {
  normal: '#9098a1', fire: '#e8722c', water: '#3b8dd8', electric: '#d9ae1b',
  grass: '#4aa54a', ice: '#4bb6cc', fighting: '#c0392b', poison: '#9b59b6',
  ground: '#c99a3f', flying: '#7c9ce0', psychic: '#e04d85', bug: '#8a9c22',
  rock: '#a8942f', ghost: '#6f5591', dragon: '#6a45e0', dark: '#6b5546',
  steel: '#8e93a8', fairy: '#d074a6',
};

export function TypeChips({ types }: { types: readonly TypeName[] }) {
  if (!types.length) {
    return null;
  }
  return (
    <span className="type-chips" aria-hidden="true">
      {types.map((type) => (
        <span
          key={type}
          className="type-chip"
          title={type}
          style={{ '--tc': TYPE_HUE[type] } as CSSProperties}
        >
          {ABBREVIATION[type] ?? type.slice(0, 3).toUpperCase()}
        </span>
      ))}
    </span>
  );
}
