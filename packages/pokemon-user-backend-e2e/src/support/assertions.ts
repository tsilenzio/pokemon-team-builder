// The list of keys lives in the spec, so a new DTO field breaks the build.
export function expectExactKeys<T extends object>(
  rows: T[],
  spec: Record<keyof T, true>
) {
  const expected = Object.keys(spec).sort();

  expect(rows.length).toBeGreaterThan(0);

  for (const row of rows) {
    expect(Object.keys(row).sort()).toEqual(expected);
  }
}
