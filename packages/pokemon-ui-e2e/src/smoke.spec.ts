import { expect, test } from '@playwright/test';

// One smoke test against the running app: the UI serving, the /api proxy
// wired, the backend answering, and the seeded 150 present. Needs the Tilt
// environment up (or any backend on localhost:3000).
test('the builder loads the seeded pokemon over the live API', async ({
  page,
}) => {
  await page.goto('/');

  await expect(
    page.getByRole('heading', { name: 'Pokemon Team Builder' })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: '#150 mewtwo' })).toBeVisible();
});
