// Captures elemental typings and the damage chart from PokeAPI. Nothing in the
// output is hand-written: every multiplier and every typing comes off the API,
// and the script fails rather than guessing.
//
//   pnpm capture:types    write the artifacts
//   pnpm verify:types     prove the two charts agree
//
// Two chart files are written from the same fetch. PokeAPI publishes both
// directions of every relation, `damage_relations.*_to` and `*_from`, so the
// pair is captured independently and then cross-checked. Only attack.json is
// read at runtime. defense.json exists to be diffed against it, which is what
// catches a bad capture that a single file could not detect on its own.
//
// The alternative, keeping one hand-maintained defensive copy, is what goes
// wrong in practice: 324 numbers written twice by hand drift apart, and the
// half nobody cross-checks is the half that ends up wrong.
//
// attack.json  chart[attacker][defender]  and the pokemon typings
// defense.json chart[defender][attacker]
//
// Both store exceptions only. Any pair not listed is 1.
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const API = 'https://pokeapi.co/api/v2';
const POKEMON_COUNT = 150;
// PokeAPI reserves ids above 10000 for unknown, shadow and stellar, which carry
// no real damage relations. The eighteen below the cutoff are the whole chart.
const REAL_TYPE_CUTOFF = 18;
const CONCURRENCY = 8;

const DATA_DIR = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../packages/pokemon-api-types/src/lib'
);

async function getJson(url, attempt = 1) {
  const response = await fetch(url);
  if (response.ok) return response.json();
  // a 429 here means the polite pacing below was still too fast
  if (attempt < 4 && (response.status === 429 || response.status >= 500)) {
    await new Promise((r) => setTimeout(r, 400 * attempt));
    return getJson(url, attempt + 1);
  }
  throw new Error(`GET ${url} failed: ${response.status} ${response.statusText}`);
}

async function mapPooled(items, fn) {
  const out = new Array(items.length);
  let cursor = 0;
  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, items.length) }, async () => {
      while (cursor < items.length) {
        const i = cursor++;
        out[i] = await fn(items[i], i);
      }
    })
  );
  return out;
}

const nameOf = (ref) => ref.name;
const idFromUrl = (url) => Number(url.replace(/\/$/, '').split('/').pop());

/** Collapses three relation lists into one sparse row, exceptions only. */
function rowFrom(zero, half, double) {
  const row = {};
  for (const name of zero.map(nameOf)) row[name] = 0;
  for (const name of half.map(nameOf)) row[name] = 0.5;
  for (const name of double.map(nameOf)) row[name] = 2;
  return row;
}

async function captureCharts() {
  const index = await getJson(`${API}/type?limit=100`);
  const wanted = index.results.filter((t) => idFromUrl(t.url) <= REAL_TYPE_CUTOFF);
  if (wanted.length !== 18) {
    throw new Error(`expected 18 types below the cutoff, the API returned ${wanted.length}`);
  }
  const details = await mapPooled(wanted, (t) => getJson(t.url));
  // canonical order, which is the type id order the API already uses
  details.sort((a, b) => a.id - b.id);

  const names = details.map((t) => t.name);
  const attack = {};
  const defense = {};
  for (const type of details) {
    const rel = type.damage_relations;
    // what this type deals, keyed by the type it is hitting
    const dealt = rowFrom(rel.no_damage_to, rel.half_damage_to, rel.double_damage_to);
    // what this type takes, keyed by the type hitting it
    const taken = rowFrom(rel.no_damage_from, rel.half_damage_from, rel.double_damage_from);
    if (Object.keys(dealt).length) attack[type.name] = dealt;
    if (Object.keys(taken).length) defense[type.name] = taken;
  }
  return { names, attack, defense };
}

async function capturePokemon(names) {
  const ids = Array.from({ length: POKEMON_COUNT }, (_, i) => i + 1);
  const rows = await mapPooled(ids, async (id) => {
    const p = await getJson(`${API}/pokemon/${id}`);
    const types = [...p.types].sort((a, b) => a.slot - b.slot).map((t) => t.type.name);
    if (!types.length || types.length > 2) {
      throw new Error(`#${id} ${p.name} returned ${types.length} types`);
    }
    for (const t of types) {
      if (!names.includes(t)) throw new Error(`#${id} ${p.name} has unknown type ${t}`);
    }
    return { id: p.id, name: p.name, types };
  });
  return rows.sort((a, b) => a.id - b.id);
}

const started = Date.now();
process.stdout.write(`capturing from ${API}\n`);
const { names, attack, defense } = await captureCharts();
process.stdout.write(`  types    ${names.length}\n`);
const pokemon = await capturePokemon(names);
process.stdout.write(`  pokemon  ${pokemon.length}\n`);

const provenance = {
  source: API,
  capturedAt: new Date().toISOString(),
  // the chart these relations describe, not the generation the pokemon are from
  chartGeneration: 'modern',
};

const count = (chart) =>
  Object.values(chart).reduce((n, row) => n + Object.keys(row).length, 0);

await writeFile(
  resolve(DATA_DIR, 'attack.json'),
  JSON.stringify(
    { ...provenance, orientation: 'chart[attacker][defender]', types: names, chart: attack, pokemon },
    null,
    2
  ) + '\n'
);
await writeFile(
  resolve(DATA_DIR, 'defense.json'),
  JSON.stringify(
    { ...provenance, orientation: 'chart[defender][attacker]', types: names, chart: defense },
    null,
    2
  ) + '\n'
);

process.stdout.write(
  `wrote attack.json (${count(attack)} pairs) and defense.json (${count(defense)} pairs) ` +
    `in ${Date.now() - started}ms\nrun \`pnpm verify:types\` to cross-check them\n`
);
