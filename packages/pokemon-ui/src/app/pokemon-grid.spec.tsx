import { fireEvent, render, screen } from '@testing-library/react';

import { PokemonGrid } from './pokemon-grid';

const pokemon = [
  { id: 1, name: 'bulbasaur' },
  { id: 25, name: 'pikachu' },
];

describe('PokemonGrid', () => {
  it('renders one button per pokemon with its local sprite', () => {
    render(<PokemonGrid pokemon={pokemon} disabled={false} onPick={vi.fn()} />);

    const button = screen.getByRole('button', { name: '#25 pikachu' });
    const sprite = button.querySelector('img');
    expect(sprite?.getAttribute('src')).toBe('/sprites/25.png');
  });

  it('reports the picked pokemon id', () => {
    const onPick = vi.fn();
    render(<PokemonGrid pokemon={pokemon} disabled={false} onPick={onPick} />);

    fireEvent.click(screen.getByRole('button', { name: '#1 bulbasaur' }));

    expect(onPick).toHaveBeenCalledWith(1);
  });

  it('disables every button when disabled', () => {
    render(<PokemonGrid pokemon={pokemon} disabled={true} onPick={vi.fn()} />);

    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveProperty('disabled', true);
    }
  });
});
