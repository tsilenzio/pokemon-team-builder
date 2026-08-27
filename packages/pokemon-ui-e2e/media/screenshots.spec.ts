import { expect, test } from '@playwright/test';
import { mkdirSync } from 'fs';
import { join } from 'path';

// Writes the README's screenshots into docs/media from the live UI, so the
// images can never drift from what the app actually renders. Creates its own
// profile and team rather than assuming database state: the first run creates
// the profile, later runs hit the 409 and select it instead.
const mediaDir = join(__dirname, '../../../docs/media');
const shot = (name: string) => join(mediaDir, name);

test('generate README screenshots', async ({ page }) => {
  mkdirSync(mediaDir, { recursive: true });

  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Pokemon Team Builder' })
  ).toBeVisible();
  await expect(page.getByRole('button', { name: '#150 mewtwo' })).toBeVisible();

  // 1. the create-profile form, name typed and not yet submitted
  await page.getByLabel('New profile name').fill('Ash');
  await page.screenshot({ path: shot('create-profile.png') });

  // create or, on a rerun's 409, accept the existing profile
  await page.getByRole('button', { name: 'Create profile' }).click();
  const select = page.getByRole('combobox', { name: 'Profile' });
  try {
    await expect(select).not.toHaveValue('', { timeout: 3000 });
  } catch {
    await expect(page.getByRole('alert')).toContainText('already taken');
  }

  // reload so the remaining shots start from one clean state on every run,
  // first run or rerun, then pick the profile fresh
  await page.reload();
  await expect(page.getByRole('button', { name: '#150 mewtwo' })).toBeVisible();
  await page
    .getByRole('combobox', { name: 'Profile' })
    .selectOption({ label: 'Ash' });
  await expect(
    page.getByRole('button', { name: 'Save team' })
  ).toBeVisible();

  // strip whatever team a previous run left so the shots are deterministic
  const removeButtons = page.getByRole('button', { name: /^Remove / });
  while ((await removeButtons.count()) > 0) {
    await removeButtons.first().click();
  }

  // 2. the grid with a partial team of three
  await page.getByRole('button', { name: '#1 bulbasaur' }).click();
  await page.getByRole('button', { name: '#4 charmander' }).click();
  await page.getByRole('button', { name: '#7 squirtle' }).click();
  await expect(
    page.getByRole('button', { name: 'Remove squirtle from slot 3' })
  ).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: shot('grid-partial-team.png') });

  // 3. the matchup views. Taller than the shared viewport, since the matrix and
  // the docked bar have to be in one frame to make sense
  await page.setViewportSize({ width: 1280, height: 1040 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: shot('type-matchups.png') });
  await page.setViewportSize({ width: 1280, height: 800 });

  // 4. the same pokemon holding two slots
  await page.getByRole('button', { name: '#4 charmander' }).click();
  await expect(
    page.getByRole('button', { name: 'Remove charmander from slot 4' })
  ).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: shot('duplicate-slots.png') });
});
