import { expect, test } from '@playwright/test';
import { deskSheet } from '../../src/desk/desk';
import { deskUnits } from '../../src/desk';
import { expectNoHorizontalScroll, readStore, seedLearner, type Fixture } from './helpers';

const intermediate = { courseId: 'P08' } as unknown as Fixture;
/** Every written question, loaded as the app loads them. */
const allUnits = deskUnits('P08');

test('a written answer: clock, first slip named, answer, own marks saved', async ({ page }) => {
  const unit = (await allUnits).find((u) => u.id === 'C10.d2');
  if (!unit) throw new Error('C10.d2 is missing');
  const sheet = deskSheet(unit, 7);
  await seedLearner(page, intermediate);
  await page.goto('/desk/run/?unit=C10.d2&seed=7');
  // Nothing of the question or its answer shows before the clock starts.
  await expect(page.getByRole('heading', { name: 'Before you start' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The question' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Open the question' }).click();
  await expect(page.getByRole('heading', { name: 'The question' })).toBeFocused();
  await expect(page.getByRole('timer')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Our answer' })).toHaveCount(0);
  await expectNoHorizontalScroll(page);
  await page.getByRole('button', { name: 'Pens down' }).click();

  // The second figure is wrong by itself; every later one is worked correctly from it.
  const own: Record<string, number> = {};
  for (const [i, c] of sheet.checkpoints.entries()) {
    own[c.id] = i === 0 ? c.value : i === 1 ? c.value - 7 : (c.fromOwn?.(own) ?? c.value);
    await page.getByRole('textbox', { name: c.label }).fill(String(own[c.id]));
  }
  await page.getByRole('button', { name: 'Check my figures' }).click();
  await expect(page.getByText('Not right', { exact: true })).toHaveCount(1);
  await expect(page.getByText('Right method, from your own earlier figure')).toHaveCount(3);
  await expect(page.getByText(`Start here: ${sheet.checkpoints[1]?.label}.`)).toBeVisible();

  await page.getByRole('button', { name: 'See the full answer' }).click();
  await expect(page.getByRole('heading', { name: 'Our answer' })).toBeFocused();
  await expect(page.getByText('It is not the institute’s marking scheme.')).toBeVisible();
  await expectNoHorizontalScroll(page);
  const steps = page.getByRole('checkbox');
  await expect(steps).toHaveCount(sheet.guide.length);
  for (const box of await steps.all()) await box.check();
  await page.getByRole('button', { name: 'Save 7 of 7 marks' }).click();
  await expect(page.getByRole('heading', { name: 'Saved: 7 of 7' })).toBeFocused();
  const saved = (await readStore<{ type: string; payload: Record<string, unknown> }>(page, 'events')).filter((e) => e.type === 'desk_marked');
  expect(saved).toHaveLength(1);
  expect(saved[0]?.payload).toMatchObject({ unitId: 'C10.d2', seed: 7, earned: 7, outOf: 7, firstWrong: sheet.checkpoints[1]?.id });

  await page.getByRole('link', { name: 'All written questions' }).click();
  await expect(page.getByText(/Last time 7 of 7\. Try it again from/)).toBeVisible();
});

test('a theory question goes straight from pens down to the answer', async ({ page }) => {
  await seedLearner(page, intermediate);
  await page.goto('/desk/run/?unit=C10.d8&seed=1');
  await page.getByRole('button', { name: 'Open the question' }).click();
  await page.getByRole('button', { name: 'Pens down' }).click();
  await expect(page.getByRole('heading', { name: 'Type your key figures' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Our answer' })).toBeVisible();
});

test('the desk lists every question of a paper by topic; an unknown one says so', async ({ page }) => {
  await seedLearner(page, intermediate);
  await page.goto('/desk/');
  await expect(page.getByRole('radio', { name: /Paper 8/ })).toBeChecked();
  for (const [paper, units] of [['8', await allUnits], ['12', await deskUnits('P12')]] as const) {
    await page.getByRole('radio', { name: `Paper ${paper} ` }).check({ force: true });
    const topics = page.locator('details');
    await expect(topics).toHaveCount(new Set(units.map((u) => u.topicId)).size);
    // Only the first topic is unfolded, so the page stays short.
    await expect(page.getByRole('button', { name: /^Start/ })).toHaveCount(units.filter((u) => u.topicId === units[0]?.topicId).length);
    await topics.evaluateAll((all) => all.forEach((d) => d.setAttribute('open', '')));
    await expect(page.getByRole('button', { name: /^Start/ })).toHaveCount(units.length);
    await expectNoHorizontalScroll(page);
  }
  await page.goto('/desk/run/?unit=nope&seed=1');
  await expect(page.getByRole('heading', { name: 'This question could not be opened' })).toBeVisible();
});
