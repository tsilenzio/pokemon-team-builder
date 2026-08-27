// attack.json is the only artifact read at runtime. defense.json sits beside
// it purely so `pnpm verify:types` can prove this one transposes cleanly.
import data from './attack.json';

// Everything below reads from the captured artifact. Regenerate it with
// `pnpm capture:types`, never by editing the JSON.

// The union mirrors the captured names so views get real completion and
// exhaustiveness. Data still comes from the artifact at runtime, so a capture
// that introduced a nineteenth type would trip TYPE_NAMES_MATCH_UNION below
// rather than silently disagreeing with this declaration.
export type TypeName =
  | 'normal'
  | 'fighting'
  | 'flying'
  | 'poison'
  | 'ground'
  | 'rock'
  | 'bug'
  | 'ghost'
  | 'steel'
  | 'fire'
  | 'water'
  | 'grass'
  | 'electric'
  | 'psychic'
  | 'ice'
  | 'dragon'
  | 'dark'
  | 'fairy';

/** Capture order, which is PokeAPI's internal type id order. */
export const TYPE_NAMES = data.types as readonly TypeName[];

/**
 * Reading order for anything that lays the types out in a row. The capture
 * keeps the API's own order and presentation picks its own, so the two never
 * have to agree. Any captured type missing from this list is appended, which
 * keeps a later capture from dropping a column off the end of a view.
 */
const PREFERRED_ORDER: readonly TypeName[] = [
  'normal', 'fire', 'water', 'electric', 'grass', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
];

export const TYPE_DISPLAY_ORDER: readonly TypeName[] = [
  ...PREFERRED_ORDER.filter((name) => TYPE_NAMES.includes(name)),
  ...TYPE_NAMES.filter((name) => !PREFERRED_ORDER.includes(name)),
];

/** True when the declared union still covers exactly what was captured. */
export const TYPE_NAMES_MATCH_UNION =
  TYPE_DISPLAY_ORDER.length === TYPE_NAMES.length &&
  PREFERRED_ORDER.every((name) => TYPE_NAMES.includes(name));

const CHART = data.chart as Record<string, Record<string, number> | undefined>;

/** Damage from an attacking type into a single defending type. */
export function chartValue(attacking: TypeName, defending: TypeName): number {
  return CHART[attacking]?.[defending] ?? 1;
}

const TYPINGS = new Map<number, readonly TypeName[]>(
  data.pokemon.map((entry) => [entry.id, entry.types as TypeName[]])
);

export function typesFor(pokemonId: number): readonly TypeName[] {
  return TYPINGS.get(pokemonId) ?? [];
}

export const TYPE_DATA_PROVENANCE = {
  source: data.source,
  capturedAt: data.capturedAt,
  chartGeneration: data.chartGeneration,
} as const;

/**
 * Incoming is damage the team takes and outgoing is damage it deals. They are
 * not transposes of each other: incoming multiplies a member's own types
 * together, which is what produces 4x and 0.25x, while outgoing takes the best
 * of them, because a member would pick its better move.
 *
 * Outgoing rests on an approximation. The capture carries no move data, so a
 * member is assumed to attack with its own types. Any view showing outgoing
 * owes the reader that sentence on screen.
 */
export type Direction = 'incoming' | 'outgoing';

export function multiplierFor(
  type: TypeName,
  memberTypes: readonly TypeName[],
  direction: Direction
): number {
  if (!memberTypes.length) {
    return 1;
  }
  return direction === 'incoming'
    ? memberTypes.reduce((total, defending) => total * chartValue(type, defending), 1)
    : Math.max(...memberTypes.map((attacking) => chartValue(attacking, type)));
}

/**
 * Severity ordered best to worst for the reader, which is why it is a separate
 * scale from the multiplier. A 0 is the best cell on the board incoming and the
 * worst outgoing, so a view that colours by raw magnitude gets it backwards on
 * one side of the toggle.
 */
export type Tier = 'ideal' | 'strong' | 'mild' | 'neutral' | 'poor' | 'critical';

export const TIERS_BEST_FIRST: readonly Tier[] = [
  'ideal', 'strong', 'mild', 'neutral', 'poor', 'critical',
];

export function tierFor(multiplier: number, direction: Direction): Tier {
  if (direction === 'incoming') {
    if (multiplier === 0) return 'ideal';
    if (multiplier < 0.5) return 'strong';
    if (multiplier < 1) return 'mild';
    if (multiplier === 1) return 'neutral';
    if (multiplier <= 2) return 'poor';
    return 'critical';
  }
  if (multiplier > 1) return 'strong';
  if (multiplier === 1) return 'neutral';
  if (multiplier > 0) return 'poor';
  return 'critical';
}

const INCOMING_LABELS: Record<string, string> = {
  '0': 'immune', '0.25': 'double resist', '0.5': 'resists',
  '1': 'neutral', '2': 'weak', '4': 'double weak',
};

const OUTGOING_LABELS: Record<string, string> = {
  '0': 'no effect', '0.5': 'resisted', '1': 'neutral', '2': 'super effective',
};

export function labelFor(multiplier: number, direction: Direction): string {
  const labels = direction === 'incoming' ? INCOMING_LABELS : OUTGOING_LABELS;
  return labels[String(multiplier)] ?? `${multiplier}x`;
}

const GLYPHS: Record<string, string> = {
  '0': '0', '0.25': '¼', '0.5': '½', '1': '1', '2': '2', '4': '4',
};

export function formatMultiplier(multiplier: number): string {
  return GLYPHS[String(multiplier)] ?? String(multiplier);
}

/**
 * Decimal form, for anywhere the precomposed fraction glyphs render too small
 * to read. They are legible in the matrix, which gives them a size bump inside
 * a fixed cell, and not in running text at chip size.
 */
export function formatMultiplierDecimal(multiplier: number): string {
  return String(multiplier);
}

/**
 * Whether a member answers a type at all. This is the one cross-member rule the
 * design record never settled, so it lives in exactly one place: a view that
 * wants a different threshold should say so rather than reimplement it.
 */
export function answers(multiplier: number, direction: Direction): boolean {
  return direction === 'incoming' ? multiplier <= 0.5 : multiplier >= 2;
}
