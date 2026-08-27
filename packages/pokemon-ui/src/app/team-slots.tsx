import { MAX_TEAM_SIZE, PokemonDto } from '@interview/pokemon-api-types';
import { ReactNode } from 'react';

import { TypeChips } from './matchup/type-chips';

interface TeamSlotsProps {
  // pokemon ids in slot order, index 0 is slot 1
  team: number[];
  pokemonById: Map<number, PokemonDto>;
  onRemove: (slotIndex: number) => void;
  // drawn inside each filled slot, so the card stays unaware of what it shows
  renderSlot?: (member: PokemonDto, slotIndex: number) => ReactNode;
  /** Slot linked from elsewhere, so a card and its matrix row light up together. */
  linkedSlot?: number | null;
  onLinkSlot?: (slotIndex: number | null) => void;
}

// removal goes by slot rather than pokemon id, the same pokemon can hold two
// slots (decision 0001), and slot number is the list key for the same reason
export function TeamSlots({
  team,
  pokemonById,
  onRemove,
  renderSlot,
  linkedSlot = null,
  onLinkSlot,
}: TeamSlotsProps) {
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
        const member = pokemonById.get(id);
        const name = member?.name ?? `#${id}`;
        return (
          <li
            key={slot}
            className={`team-slot${index === linkedSlot ? ' is-linked' : ''}`}
            onPointerEnter={() => onLinkSlot?.(index)}
            onPointerLeave={() => onLinkSlot?.(null)}
          >
            <button
              type="button"
              onClick={() => onRemove(index)}
              onFocus={() => onLinkSlot?.(index)}
              onBlur={() => onLinkSlot?.(null)}
              aria-label={`Remove ${name} from slot ${slot}`}
            >
              <img src={`/sprites/${id}.png`} alt="" />
              <span>{name}</span>
              {member ? <TypeChips types={member.types} /> : null}
              {member ? renderSlot?.(member, index) : null}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
