import { expect, test, type Page } from '@playwright/test';
import { EXAM_TERMS, sittingLabel } from '../../src/content/exams';
import { courseTitle, createLearner, firstTopicOf, greeting, isStatic, readStore, startsWith, STORAGE_WARNING } from './helpers';

/** The exam sitting stored for the (only) learner; null when not set. */
const storedSitting = async (page: Page) => (await readStore<{ examSitting?: string }>(page, 'learners'))[0]?.examSitting ?? null;

/** A term far enough ahead to be on offer for a long time. */
const TERM = EXAM_TERMS[EXAM_TERMS.length - 1] as (typeof EXAM_TERMS)[number];

test.use({ colorScheme: 'light' });

test('creates a learner and lands on home', async ({ page }) => {
  await page.goto('/');
  await createLearner(page);

  const continueCard = page.getByRole('region', { name: 'Next step' });
  await expect(continueCard.getByRole('link', { name: 'Start' })).toHaveAttribute('href', `/play/?level=${firstTopicOf('P01').level.id}`);
  await expect(page.getByRole('region', { name: 'Your papers' }).getByRole('button', { name: startsWith(courseTitle('P01')) })).toHaveAttribute('aria-pressed', 'true');
  expect((await readStore<{ dailyGoalXp: number }>(page, 'learners')).map((l) => l.dailyGoalXp)).toEqual([50]);
  // Nothing is answered yet, so the method is shown in place of the day's figures.
  await expect(page.getByRole('region', { name: 'How you get there' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Today' })).toHaveCount(0);
  await expect(page.getByText(STORAGE_WARNING)).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();

  // The learner is remembered: a reload stays on home.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: greeting() })).toBeVisible();
});

test('theme toggle persists after reload', async ({ page }) => {
  await page.goto('/');
  await createLearner(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Settings' }).click();
  await expect(page).toHaveURL(/\/settings\/$/);
  await page.getByRole('radio', { name: 'Dark' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.reload();
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the exam term is kept after reload and can be cleared', async ({ page }) => {
  await page.goto('/');
  await createLearner(page);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Settings' }).click();
  await expect(page).toHaveURL(/\/settings\/$/);
  const sitting = page.getByRole('main').getByRole('group', { name: 'Exam term' });
  await expect(sitting.getByRole('radio', { name: 'Not sure yet' })).toBeChecked();

  // The terms are June and December, the next one first.
  await expect(sitting.getByRole('radio')).toHaveCount((await sitting.getByRole('radio', { name: /^(June|December) \d{4}$/ }).count()) + 1);
  await sitting.getByRole('radio', { name: sittingLabel(TERM) }).check();
  // Reload only once the choice is stored: a reload straight after the tap can cut the write short.
  await expect.poll(() => storedSitting(page)).toBe(TERM);
  await page.reload();
  await expect(sitting.getByRole('radio', { name: sittingLabel(TERM) })).toBeChecked();

  await sitting.getByRole('radio', { name: 'Not sure yet' }).check();
  await expect.poll(() => storedSitting(page)).toBeNull();
  await page.reload();
  await expect(sitting.getByRole('radio', { name: 'Not sure yet' })).toBeChecked();
  await expect(sitting.getByRole('radio', { name: sittingLabel(TERM) })).not.toBeChecked();
});

test('the sound switch is off, cannot be changed and says it is coming soon', async ({ page }) => {
  await page.goto('/');
  await createLearner(page);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Settings' }).click();
  const sound = page.getByRole('switch', { name: 'Sound' });
  await expect(sound).toBeDisabled();
  await expect(sound).not.toBeChecked();
  await expect(sound).toHaveAccessibleDescription(/Coming soon/);
  await expect(page.getByText(/^Coming soon: sounds/)).toBeVisible();
});

test('settings offers no paper download where it cannot work', async ({ page }) => {
  // `next dev` writes no list of topic chunks, as a browser without service workers has no worker.
  test.skip(isStatic, 'The static export can download papers.');
  await page.goto('/');
  await createLearner(page);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Settings' }).click();
  const offline = page.getByRole('region', { name: 'Offline', exact: true });
  await expect(offline.getByText('Offline download is available in the installed app or a supporting browser.')).toBeVisible();
  await expect(offline.getByRole('button')).toHaveCount(0);
  await expect(offline.getByText(/Download a whole paper/)).toHaveCount(0);
});

test('storage warning shows when indexedDB is blocked', async ({ page }) => {
  await page.goto('/?__noidb=1');
  await createLearner(page, 'Ravi');

  const warning = page.getByText(STORAGE_WARNING);
  await expect(warning).toBeVisible();
  const continueCard = page.getByRole('region', { name: 'Next step' });
  await expect(continueCard.getByRole('link', { name: 'Start' })).toHaveAttribute('href', `/play/?level=${firstTopicOf('P01').level.id}`);
});

test('a failed outline load offers Try again and then opens', async ({ page }) => {
  let failed = false;
  await page.route('**/outline.2.json', (route) => {
    if (failed) return route.continue();
    failed = true;
    return route.abort();
  });
  await page.goto('/');
  await expect(page.getByText('The topic list could not be loaded')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('The topic list could not be loaded')).toHaveCount(0);
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
});
