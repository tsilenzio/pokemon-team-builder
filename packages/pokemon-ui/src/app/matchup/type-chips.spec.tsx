import { PokemonDto } from '@interview/pokemon-api-types';
import { render, screen } from '@testing-library/react';

import { TYPE_HUE, TypeChips } from './type-chips';

describe('TypeChips', () => {
  it('abbreviates a single type', () => {
    render(<TypeChips types={['electric']} />);
    expect(screen.getByTitle('electric').textContent).toBe('ELE');
  });

  it('keeps a dual type in slot order', () => {
    render(<TypeChips types={['water', 'psychic']} />);
    expect(screen.getAllByTitle(/water|psychic/).map((n) => n.textContent)).toEqual([
      'WAT',
      'PSY',
    ]);
  });

  it('carries its own hue, so the fill and border derive from one value', () => {
    render(<TypeChips types={['water', 'psychic']} />);
    expect(screen.getByTitle('water').style.getPropertyValue('--tc')).toBe(
      TYPE_HUE.water
    );
    expect(screen.getByTitle('psychic').style.getPropertyValue('--tc')).toBe(
      TYPE_HUE.psychic
    );
  });

  it('gives every type a distinct hue', () => {
    const hues = Object.values(TYPE_HUE);
    expect(new Set(hues).size).toBe(hues.length);
  });

  it('renders nothing rather than an empty box for a typeless entry', () => {
    const { container } = render(<TypeChips types={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('covers every type the DTO can carry', () => {
    const all: PokemonDto['types'] = [
      'normal', 'fire', 'water', 'electric', 'grass', 'ice', 'fighting', 'poison',
      'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark',
      'steel', 'fairy',
    ];
    render(<TypeChips types={all} />);
    for (const type of all) {
      expect(screen.getByTitle(type).textContent).toHaveLength(3);
    }
  });
});
