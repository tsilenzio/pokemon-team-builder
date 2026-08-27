import { MAX_TEAM_SIZE, PokemonDto } from '@interview/pokemon-api-types';
import { fireEvent, render, screen } from '@testing-library/react';

import { TeamSlots } from './team-slots';

const pokemonById = new Map<number, PokemonDto>([
  [4, { id: 4, name: 'charmander', types: ['fire'] }],
  [7, { id: 7, name: 'squirtle', types: ['water'] }],
]);

describe('TeamSlots', () => {
  it('renders filled slots in order and the rest as empty', () => {
    render(
      <TeamSlots team={[7, 4]} pokemonById={pokemonById} onRemove={vi.fn()} />
    );

    const slots = screen.getAllByRole('listitem');
    expect(slots).toHaveLength(MAX_TEAM_SIZE);
    expect(slots[0].textContent).toContain('squirtle');
    expect(slots[1].textContent).toContain('charmander');
    expect(slots[2].textContent).toContain('Slot 3 empty');
    expect(slots[MAX_TEAM_SIZE - 1].textContent).toContain(
      `Slot ${MAX_TEAM_SIZE} empty`
    );
  });

  it('renders the same pokemon in two slots when picked twice', () => {
    render(
      <TeamSlots team={[4, 4]} pokemonById={pokemonById} onRemove={vi.fn()} />
    );

    expect(
      screen.getByRole('button', { name: 'Remove charmander from slot 1' })
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Remove charmander from slot 2' })
    ).toBeTruthy();
  });

  it('reports removal by slot index, not by pokemon id', () => {
    const onRemove = vi.fn();
    render(
      <TeamSlots team={[4, 7, 4]} pokemonById={pokemonById} onRemove={onRemove} />
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove charmander from slot 3' })
    );

    expect(onRemove).toHaveBeenCalledWith(2);
  });
});
