import { PokemonDto } from '@interview/pokemon-api-types';

import { TypeChips } from './matchup/type-chips';

interface PokemonGridProps {
  pokemon: PokemonDto[];
  disabled: boolean;
  onPick: (id: number) => void;
  // reports the card being pointed at, so a preview elsewhere can follow it
  onHover?: (candidate: PokemonDto | null) => void;
}

export function PokemonGrid({
  pokemon,
  disabled,
  onPick,
  onHover,
}: PokemonGridProps) {
  return (
    <ul
      className="pokemon-grid"
      onPointerLeave={onHover ? () => onHover(null) : undefined}
    >
      {pokemon.map((entry) => (
        <li key={entry.id}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(entry.id)}
            onPointerEnter={onHover ? () => onHover(entry) : undefined}
            onFocus={onHover ? () => onHover(entry) : undefined}
          >
            <img src={`/sprites/${entry.id}.png`} alt="" />
            <span>
              #{entry.id} {entry.name}
            </span>
            {/* the chips are abbreviations, so the spoken name spells the
                types out rather than reading "FIR FLY" */}
            {entry.types.length > 0 && (
              <span className="visually-hidden">, {entry.types.join(' ')}</span>
            )}
            <TypeChips types={entry.types} />
          </button>
        </li>
      ))}
    </ul>
  );
}
