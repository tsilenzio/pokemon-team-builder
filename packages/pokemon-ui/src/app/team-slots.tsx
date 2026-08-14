import { MAX_TEAM_SIZE, PokemonDto } from '@interview/pokemon-api-types';

interface TeamSlotsProps {
  // pokemon ids in slot order, index 0 is slot 1
  team: number[];
  pokemonById: Map<number, PokemonDto>;
  onRemove: (slotIndex: number) => void;
}

// removal goes by slot rather than pokemon id, the same pokemon can hold two
// slots (decision 0001), and slot number is the list key for the same reason
export function TeamSlots({ team, pokemonById, onRemove }: TeamSlotsProps) {
  return (
    <ol className="team-slots">
      {Array.from({ length: MAX_TEAM_SIZE }, (_, index) => {
        const slot = index + 1;
        const id = team[index];
        if (id === undefined) {
          return (
            <li key={slot} className="team-slot team-slot-empty">
              Slot {slot} empty
            </li>
          );
        }
        const name = pokemonById.get(id)?.name ?? `#${id}`;
        return (
          <li key={slot} className="team-slot">
            <button
              type="button"
              onClick={() => onRemove(index)}
              aria-label={`Remove ${name} from slot ${slot}`}
            >
              <img src={`/sprites/${id}.png`} alt="" />
              <span>{name}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
