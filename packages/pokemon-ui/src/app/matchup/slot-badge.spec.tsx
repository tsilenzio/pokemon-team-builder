import { PokemonDto } from '@interview/pokemon-api-types';
import { render, screen } from '@testing-library/react';

import { SlotBadge, SlotBadgeLegend } from './slot-badge';

const charizard: PokemonDto = { id: 6, name: 'charizard', types: ['fire', 'flying'] };
const pikachu: PokemonDto = { id: 25, name: 'pikachu', types: ['electric'] };

const counts = () =>
  screen
    .getAllByTitle(/of 18 types$/)
    .map((node) => node.textContent);

describe('SlotBadge', () => {
  it('counts weaknesses, resistances and immunities taking damage', () => {
    render(<SlotBadge member={charizard} direction="incoming" />);
    // 3 weak (rock, water, electric), 6 resist, 1 immune (ground)
    expect(counts()).toEqual(['3', '6', '1']);
  });

  it('names the worst matchup taking damage', () => {
    render(<SlotBadge member={charizard} direction="incoming" />);
    expect(screen.getByText('rock 4x')).toBeTruthy();
  });

  it('swaps what the three numbers mean rather than adding a fourth', () => {
    const { unmount } = render(<SlotBadge member={charizard} direction="incoming" />);
    expect(counts()).toHaveLength(3);
    unmount();
    render(<SlotBadge member={charizard} direction="outgoing" />);
    expect(counts()).toHaveLength(3);
  });

  it('names the wall rather than the weakness when dealing damage', () => {
    render(<SlotBadge member={pikachu} direction="outgoing" />);
    // electric cannot touch ground at all
    expect(screen.getByText('ground 0x')).toBeTruthy();
  });

  it('reports no extremes when nothing stands out', () => {
    const plain: PokemonDto = { id: 999, name: 'nothing', types: [] };
    render(<SlotBadge member={plain} direction="incoming" />);
    expect(screen.getByText('no extremes')).toBeTruthy();
  });
});

describe('SlotBadgeLegend', () => {
  it('relabels itself with the direction', () => {
    const { unmount } = render(<SlotBadgeLegend direction="incoming" />);
    expect(screen.getByText('immune to')).toBeTruthy();
    unmount();
    render(<SlotBadgeLegend direction="outgoing" />);
    expect(screen.getByText('walled by')).toBeTruthy();
  });
});
