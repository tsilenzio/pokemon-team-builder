import { PokemonDto } from '@interview/pokemon-api-types';

interface PokemonGridProps {
  pokemon: PokemonDto[];
  disabled: boolean;
  onPick: (id: number) => void;
}

export function PokemonGrid({ pokemon, disabled, onPick }: PokemonGridProps) {
  return (
    <ul className="pokemon-grid">
      {pokemon.map((entry) => (
        <li key={entry.id}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPick(entry.id)}
          >
            <img src={`/sprites/${entry.id}.png`} alt="" />
            <span>
              #{entry.id} {entry.name}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
