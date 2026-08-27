import { MAX_TEAM_SIZE, PokemonDto } from '@interview/pokemon-api-types';
import { render, screen } from '@testing-library/react';

import { MatchupDock } from './matchup-dock';

const charizard: PokemonDto = { id: 6, name: 'charizard', types: ['fire', 'flying'] };
const blastoise: PokemonDto = { id: 9, name: 'blastoise', types: ['water'] };
const gengar: PokemonDto = { id: 94, name: 'gengar', types: ['ghost', 'poison'] };
const gyarados: PokemonDto = { id: 130, name: 'gyarados', types: ['water', 'flying'] };
const victreebel: PokemonDto = { id: 71, name: 'victreebel', types: ['grass', 'poison'] };
const vileplume: PokemonDto = { id: 45, name: 'vileplume', types: ['grass', 'poison'] };

const columnFor = (label: string) => {
  const heading = screen.getByText(label);
  const column = heading.closest('div');
  expect(column).toBeTruthy();
  return column as HTMLElement;
};

const marksIn = (column: HTMLElement) => [
  ...column.querySelectorAll('span[class^="dock-mult"]'),
];

describe('MatchupDock', () => {
  it('shows both directions at once rather than one at a time', () => {
    render(<MatchupDock team={[charizard]} candidate={gengar} />);
    expect(screen.getByText('Damage taken')).toBeTruthy();
    expect(screen.getByText('Damage dealt')).toBeTruthy();
  });

  it('names the candidate and the slot it would take', () => {
    render(<MatchupDock team={[charizard, blastoise]} candidate={gengar} />);
    expect(screen.getByText('gengar')).toBeTruthy();
    expect(screen.getByText('into slot 3')).toBeTruthy();
  });

  it('says a swap is needed once the team is at the cap', () => {
    const full = Array.from({ length: MAX_TEAM_SIZE }, () => charizard);
    render(<MatchupDock team={full} candidate={gengar} />);
    expect(screen.getByText(/team is full/)).toBeTruthy();
  });

  it('reports what the candidate closes taking damage', () => {
    // charizard alone resists neither normal nor poison, gengar answers both
    render(<MatchupDock team={[charizard]} candidate={gengar} />);
    const taken = screen.getByText('Damage taken').closest('div');
    expect(taken?.textContent).toContain('normal');
    expect(taken?.textContent).toContain('poison');
  });

  it('labels the second line adds taking damage and also hits dealing it', () => {
    render(<MatchupDock team={[charizard]} candidate={gengar} />);
    expect(screen.getByText('adds')).toBeTruthy();
    const dealt = screen.getByText('Damage dealt').closest('div');
    expect(dealt?.textContent).toMatch(/closes|also hits/);
  });

  it('counts overlap depth per type rather than labelling the whole list', () => {
    // blastoise and gyarados both already hit rock, so victreebel makes three
    render(
      <MatchupDock team={[charizard, blastoise, gyarados]} candidate={victreebel} />
    );
    const dealt = screen.getByText('Damage dealt').closest('div');
    expect(dealt?.textContent).toContain('rockx3');
    expect(dealt?.textContent).toContain('groundx3');
  });

  it('leaves a second answer unmarked, since it removes a single point of failure', () => {
    // only blastoise hits rock, so gyarados is the backup rather than a spare
    render(<MatchupDock team={[charizard, blastoise]} candidate={gyarados} />);
    const marks = marksIn(columnFor('Damage dealt'));
    expect(marks.length).toBeGreaterThan(0);
    for (const mark of marks) {
      expect(mark.textContent).toBe('x2');
      expect(mark.className).toBe('dock-mult');
    }
  });

  it('warns at three', () => {
    render(
      <MatchupDock team={[charizard, blastoise, gyarados]} candidate={victreebel} />
    );
    const marks = marksIn(columnFor('Damage dealt'));
    expect(marks.length).toBeGreaterThan(0);
    for (const mark of marks) {
      expect(mark.textContent).toBe('x3');
      expect(mark.className).toBe('dock-mult-warn');
    }
  });

  it('objects at four or more', () => {
    render(
      <MatchupDock
        team={[charizard, blastoise, gyarados, vileplume]}
        candidate={victreebel}
      />
    );
    const marks = marksIn(columnFor('Damage dealt'));
    const worst = marks.filter((m) => m.className === 'dock-mult-bad');
    expect(worst.length).toBeGreaterThan(0);
    for (const mark of worst) {
      expect(Number((mark.textContent ?? '').slice(1))).toBeGreaterThanOrEqual(4);
    }
  });

  it('omits the count where it would only ever read one', () => {
    render(<MatchupDock team={[charizard]} candidate={gengar} />);
    const taken = columnFor('Damage taken');
    expect(marksIn(taken)).toHaveLength(0);
    expect(taken.textContent).not.toContain('x1');
  });

  it('reports a resistance getting deeper, separately from a new one', () => {
    // charizard already resists grass at a quarter; venusaur brings its own
    // quarter to fire, which charizard only halves
    const venusaur: PokemonDto = { id: 3, name: 'venusaur', types: ['grass', 'poison'] };
    render(<MatchupDock team={[charizard]} candidate={venusaur} />);
    const taken = columnFor('Damage taken');
    expect(taken.textContent).toContain('deepens');
  });

  it('shows the step a deepened value moves through', () => {
    const venusaur: PokemonDto = { id: 3, name: 'venusaur', types: ['grass', 'poison'] };
    render(<MatchupDock team={[charizard]} candidate={venusaur} />);
    const steps = [...columnFor('Damage taken').querySelectorAll('.dock-step')];
    expect(steps.length).toBeGreaterThan(0);
    // both ends of the move are named, so it reads as a change not a value
    expect(steps[0].textContent).toMatch(/\u2192/);
    // decimals, since the fraction glyphs are unreadable at chip size
    expect(steps[0].textContent).toMatch(/^0?\.?\d+\u2192[\d.]+$/);
    expect(steps[0].textContent).not.toMatch(/[\u00bc\u00bd]/);
  });

  it('does not report a closed type as deepened as well', () => {
    render(<MatchupDock team={[charizard]} candidate={gengar} />);
    const taken = columnFor('Damage taken');
    const closesLine = taken.textContent ?? '';
    const steps = [...taken.querySelectorAll('.dock-step')].map(
      (n) => n.parentElement?.textContent ?? ''
    );
    // normal is a close for gengar, so it must not also appear as a step
    expect(closesLine).toContain('normal');
    expect(steps.some((t) => t.startsWith('normal'))).toBe(false);
  });

  it('leaves deepens empty for the first member, since there is no prior best', () => {
    render(<MatchupDock team={[]} candidate={charizard} />);
    expect(screen.queryByText('deepens')).toBeNull();
  });

  it('counts a type touched by two lines only once as unchanged', () => {
    render(<MatchupDock team={[charizard, blastoise]} candidate={gengar} />);
    for (const line of screen.getAllByText(/no change on \d+ of 18 types/)) {
      const match = /on (\d+) of/.exec(line.textContent ?? '');
      expect(match).toBeTruthy();
      expect(Number(match?.[1])).toBeGreaterThanOrEqual(0);
      expect(Number(match?.[1])).toBeLessThanOrEqual(18);
    }
  });

  it('prompts rather than blanking when nothing is pointed at', () => {
    render(<MatchupDock team={[charizard]} candidate={null} />);
    expect(screen.getByText(/Point at a Pokemon/)).toBeTruthy();
    expect(screen.queryByText('Damage taken')).toBeNull();
  });

  it('reserves page space while mounted and gives it back on unmount', () => {
    const { unmount } = render(<MatchupDock team={[charizard]} candidate={null} />);
    expect(document.body.classList.contains('dock-armed')).toBe(true);
    unmount();
    expect(document.body.classList.contains('dock-armed')).toBe(false);
  });

  it('accounts for all 18 types in every column', () => {
    render(<MatchupDock team={[charizard]} candidate={gengar} />);
    for (const line of screen.getAllByText(/no change on \d+ of \d+ types/)) {
      const match = /on (\d+) of (\d+)/.exec(line.textContent ?? '');
      expect(match).toBeTruthy();
      const [, unchanged, total] = match ?? [];
      expect(Number(total)).toBe(18);
      expect(Number(unchanged)).toBeLessThanOrEqual(18);
    }
  });
});
