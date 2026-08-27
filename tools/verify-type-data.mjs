// Cross-checks the two captured charts against each other.
//
//   pnpm verify:types
//
// attack.json is chart[attacker][defender] and defense.json is
// chart[defender][attacker]. They come from opposite halves of the same PokeAPI
// response, so one is the transpose of the other and every one of the 324 cells
// has to agree. A disagreement means the capture is bad, and this exits
// non-zero rather than letting a wrong multiplier reach a view.
//
// Only attack.json is read at runtime. defense.json earns its place here.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const DATA_DIR = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../packages/pokemon-api-types/src/lib'
);

const read = async (name) =>
  JSON.parse(await readFile(resolve(DATA_DIR, name), 'utf8'));

const [attack, defense] = await Promise.all([read('attack.json'), read('defense.json')]);

const failures = [];
const fail = (message) => failures.push(message);

const value = (chart, outer, inner) => chart[outer]?.[inner] ?? 1;
const LADDER = [0, 0.5, 2];

if (attack.types.length !== 18) {
  fail(`attack.json carries ${attack.types.length} types, expected 18`);
}
if (attack.types.join() !== defense.types.join()) {
  fail('the two files disagree about which types exist, or about their order');
}
if (attack.capturedAt !== defense.capturedAt) {
  fail(
    `the files are from different captures: attack ${attack.capturedAt}, ` +
      `defense ${defense.capturedAt}. Re-run \`pnpm capture:types\`.`
  );
}

const types = attack.types;

// every stored multiplier is one the game actually produces
for (const [label, file] of [
  ['attack', attack.chart],
  ['defense', defense.chart],
]) {
  for (const [outer, row] of Object.entries(file)) {
    if (!types.includes(outer)) fail(`${label}.json has a row for unknown type ${outer}`);
    for (const [inner, multiplier] of Object.entries(row)) {
      if (!types.includes(inner)) {
        fail(`${label}.json ${outer} references unknown type ${inner}`);
      }
      if (!LADDER.includes(multiplier)) {
        fail(`${label}.json ${outer} -> ${inner} is ${multiplier}, off the ladder`);
      }
    }
  }
}

// the check that matters: one file is the transpose of the other
let compared = 0;
let exceptions = 0;
for (const attacker of types) {
  for (const defender of types) {
    compared++;
    const dealt = value(attack.chart, attacker, defender);
    const taken = value(defense.chart, defender, attacker);
    if (dealt !== 1) exceptions++;
    if (dealt !== taken) {
      fail(
        `${attacker} -> ${defender}: attack.json says ${dealt}, ` +
          `defense.json says ${taken}`
      );
    }
  }
}

// typings reference types that exist, and every seeded id is present
const seen = new Set();
for (const entry of attack.pokemon) {
  if (seen.has(entry.id)) fail(`pokemon id ${entry.id} appears twice`);
  seen.add(entry.id);
  if (!entry.types.length || entry.types.length > 2) {
    fail(`#${entry.id} ${entry.name} has ${entry.types.length} types`);
  }
  for (const type of entry.types) {
    if (!types.includes(type)) fail(`#${entry.id} ${entry.name} has unknown type ${type}`);
  }
}
for (let id = 1; id <= 150; id++) {
  if (!seen.has(id)) fail(`pokemon id ${id} is missing from the capture`);
}

process.stdout.write(
  `captured ${attack.capturedAt}\n` +
    `  ${types.length} types, ${compared} cells compared, ${exceptions} non-neutral\n` +
    `  ${attack.pokemon.length} pokemon, ${attack.pokemon.filter((p) => p.types.length === 2).length} dual-typed\n`
);

if (failures.length) {
  process.stdout.write(`\n${failures.length} problem(s):\n`);
  for (const message of failures) process.stdout.write(`  ${message}\n`);
  process.exit(1);
}
process.stdout.write('  attack.json and defense.json agree on every cell\n');
