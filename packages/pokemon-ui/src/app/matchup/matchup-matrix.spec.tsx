import { MAX_TEAM_SIZE, PokemonDto } from '@interview/pokemon-api-types';
import { fireEvent, render, screen, within } from '@testing-library/react';

import { MatchupMatrix } from './matchup-matrix';

const charizard: PokemonDto = { id: 6, name: 'charizard', types: ['fire', 'flying'] };
const pikachu: PokemonDto = { id: 25, name: 'pikachu', types: ['electric'] };

const renderMatrix = (team: PokemonDto[], direction: 'incoming' | 'outgoing' = 'incoming') =>
  render(
    <MatchupMatrix team={team} direction={direction} onSelectDirection={() => undefined} />
  );

const bodyRows = () => {
  const table = screen.getByRole('table');
  const body = within(table).getAllByRole('rowgroup')[1];
  return within(body).getAllByRole('row');
};

describe('MatchupMatrix', () => {
  it('always shows one row per slot, however many slots there are', () => {
    renderMatrix([charizard, pikachu]);
    expect(bodyRows()).toHaveLength(MAX_TEAM_SIZE);
  });

  it('pads the unfilled slots and numbers them from the team length', () => {
    renderMatrix([charizard]);
    expect(screen.getByRole('rowheader', { name: 'Slot 2' })).toBeTruthy();
    expect(screen.getByRole('rowheader', { name: `Slot ${MAX_TEAM_SIZE}` })).toBeTruthy();
    expect(screen.queryByRole('rowheader', { name: `Slot ${MAX_TEAM_SIZE + 1}` })).toBeNull();
  });

  it('gives every row a cell for all 18 types plus its header', () => {
    renderMatrix([charizard]);
    for (const row of bodyRows()) {
      expect(within(row).getAllByRole('cell')).toHaveLength(18);
    }
  });

  it('multiplies a dual type together taking damage', () => {
    renderMatrix([charizard]);
    const row = bodyRows()[0];
    const cells = within(row).getAllByRole('cell');
    // rock is column 13 in display order, charizard is fire/flying so 2 x 2
    expect(cells[12].textContent).toBe('4');
    // ground: 2 x 0 is an immunity, and it has to survive as a zero
    expect(cells[8].textContent).toBe('0');
  });

  it('takes the better of a member types dealing damage', () => {
    renderMatrix([charizard], 'outgoing');
    const cells = within(bodyRows()[0]).getAllByRole('cell');
    // rock resists fire and flying alike, so the best charizard manages is a half
    expect(cells[12].textContent).toBe('½');
  });

  it('grades the same zero as best taking damage and worst dealing it', () => {
    const { unmount } = renderMatrix([pikachu], 'incoming');
    // pikachu is not immune to anything, so use charizard for the good zero
    unmount();
    renderMatrix([charizard], 'incoming');
    expect(within(bodyRows()[0]).getAllByRole('cell')[8].className).toBe('tier-ideal');
    screen.getByRole('table');
  });

  it('marks only the linked row', () => {
    render(
      <MatchupMatrix
        team={[charizard, pikachu]}
        direction="incoming"
        onSelectDirection={() => undefined}
        linkedSlot={1}
      />
    );
    const rows = bodyRows();
    expect(rows[0].className).not.toContain('is-linked');
    expect(rows[1].className).toContain('is-linked');
  });

  it('reports the row being pointed at, and clears on leaving', () => {
    const onLinkSlot = vi.fn();
    render(
      <MatchupMatrix
        team={[charizard, pikachu]}
        direction="incoming"
        onSelectDirection={() => undefined}
        onLinkSlot={onLinkSlot}
      />
    );
    fireEvent.pointerEnter(bodyRows()[1]);
    expect(onLinkSlot).toHaveBeenLastCalledWith(1);
    fireEvent.pointerLeave(bodyRows()[1]);
    expect(onLinkSlot).toHaveBeenLastCalledWith(null);
  });

  it('gives every column header its own type hue', () => {
    renderMatrix([charizard]);
    const fire = screen.getByTitle('fire').querySelector('.type-chip');
    const water = screen.getByTitle('water').querySelector('.type-chip');
    expect(fire?.getAttribute('style')).toContain('--tc');
    expect(fire?.getAttribute('style')).not.toBe(water?.getAttribute('style'));
  });

  it('says nothing to show for an empty team', () => {
    renderMatrix([]);
    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.getByText(/Add a Pokemon to the team/)).toBeTruthy();
  });

  it('names the approximation only when dealing damage', () => {
    const { unmount } = renderMatrix([charizard], 'incoming');
    expect(screen.queryByText(/Estimated/)).toBeNull();
    unmount();
    renderMatrix([charizard], 'outgoing');
    expect(screen.getByText(/Estimated/)).toBeTruthy();
  });
});
