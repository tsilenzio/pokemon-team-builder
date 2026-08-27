import {
  Direction,
  PokemonDto,
  TYPE_DISPLAY_ORDER,
  TypeName,
  answers,
  multiplierFor,
} from '@interview/pokemon-api-types';

export interface Overlap {
  type: TypeName;
  /** How many members share this after the candidate joins. Dealing damage that
   *  is coverage depth, so 2 removes a single point of failure and 4 is waste.
   *  Taking damage it is how many members would then be weak to the type. */
  depth: number;
}

export interface Improvement {
  type: TypeName;
  from: number;
  to: number;
}

export interface Delta {
  direction: Direction;
  /** Types the team could not answer that the candidate answers. Always depth
   *  one by definition, so these carry no count. */
  closes: TypeName[];
  /** Types where the team's best value improves without crossing the threshold
   *  that `closes` reports. Taking damage that is a resistance getting deeper,
   *  a half becoming a quarter or an immunity. Dealing it, a resisted matchup
   *  becoming neutral. Different from an overlap, which adds a body at a value
   *  the team already had. */
  deepens: Improvement[];
  /** Taking damage, types the candidate is weak to. Dealing it, types it
   *  covers that the team already covered. */
  second: Overlap[];
  secondLabel: string;
  unchanged: number;
}

const covered = (team: PokemonDto[], direction: Direction) => {
  const set = new Set<TypeName>();
  for (const type of TYPE_DISPLAY_ORDER) {
    if (team.some((m) => answers(multiplierFor(type, m.types ?? [], direction), direction))) {
      set.add(type);
    }
  }
  return set;
};

/**
 * What adding one candidate would change. Every view that previews a pick reads
 * this, so two of them cannot disagree about the same team.
 */
export function deltaFor(
  team: PokemonDto[],
  candidate: PokemonDto,
  direction: Direction
): Delta {
  const before = covered(team, direction);
  const after = covered([...team, candidate], direction);
  const closes = TYPE_DISPLAY_ORDER.filter((t) => after.has(t) && !before.has(t));

  const at = (member: PokemonDto, type: TypeName) =>
    multiplierFor(type, member.types ?? [], direction);

  // lower is better taking damage, higher is better dealing it
  const improves = (next: number, current: number) =>
    direction === 'incoming' ? next < current : next > current;

  const teamBest = (type: TypeName) =>
    team
      .map((member) => at(member, type))
      .reduce(
        (best, value) => (improves(value, best) ? value : best),
        direction === 'incoming' ? Infinity : -Infinity
      );

  // An improvement the candidate makes to a value the team already held. A type
  // reported by `closes` is left out, since crossing the threshold is the
  // bigger statement and reporting both would double count it.
  const deepens: Improvement[] = team.length
    ? TYPE_DISPLAY_ORDER.flatMap((type) => {
        if (closes.includes(type)) return [];
        const from = teamBest(type);
        const to = at(candidate, type);
        return improves(to, from) ? [{ type, from, to }] : [];
      })
    : [];

  const sharing = (type: TypeName) =>
    team.filter((m) =>
      direction === 'incoming'
        ? at(m, type) >= 2
        : answers(at(m, type), 'outgoing')
    ).length;

  const overlapping =
    direction === 'incoming'
      ? TYPE_DISPLAY_ORDER.filter((t) => at(candidate, t) >= 2)
      : TYPE_DISPLAY_ORDER.filter((t) => before.has(t) && at(candidate, t) >= 2);

  const second: Overlap[] = overlapping.map((type) => ({
    type,
    depth: sharing(type) + 1,
  }));

  // a type can be both deepened and an overlap, so the untouched count is what
  // no line mentions at all rather than the sum of the lines
  const mentioned = new Set<TypeName>([
    ...closes,
    ...deepens.map((entry) => entry.type),
    ...second.map((entry) => entry.type),
  ]);

  return {
    direction,
    closes: [...closes],
    deepens,
    second,
    // count-agnostic, because the depth varies from type to type inside one list
    secondLabel: direction === 'incoming' ? 'adds' : 'also hits',
    unchanged: TYPE_DISPLAY_ORDER.length - mentioned.size,
  };
}
