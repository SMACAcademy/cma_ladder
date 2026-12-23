import { expect, test, type Page } from '@playwright/test';
import { modulesOf } from '../../src/content/syllabus';
import { courseTitle, createLearner, outlineTopicIds, passed, plannedTopics, seedLearner, topicOf, topicSummary, topicTitle } from './helpers';

async function expectNoHorizontalScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
}

test('the paper page lists A09 under its module', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seedLearner(page, { courseId: 'P02' });
  await page.goto('/');

  // The bottom navigation's Learn link resolves to the learner's paper.
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Learn' }).click();
  await expect(page).toHaveURL(/\/paper\/p02\/$/);
  await expect(page.getByRole('heading', { level: 1, name: courseTitle('P02') })).toBeVisible();

  const { title, moduleTitle, levels } = topicOf('A09');
  const section = page.getByRole('region', { name: moduleTitle });
  const topic = section.getByRole('link', { name: title });
  const card = section.getByRole('listitem').filter({ has: page.getByRole('link', { name: title }) });
  await expect(topic).toHaveAttribute('href', '/topic/A09/');
  await expect(card.getByText(`0 of ${levels.length} levels passed`)).toBeVisible();
  const { blockWeight, topics } = modulesOf('P02').find((m) => m.title === moduleTitle)!;
  await expect(card).toContainText(`${blockWeight}% of the paper, shared by ${topics.length} topics`);
  await expect(card.getByRole('progressbar', { name: 'Mastery' })).toHaveAttribute('aria-valuetext', '0 percent, Not started');
  await expectNoHorizontalScroll(page);

  await topic.click();
  await expect(page).toHaveURL(/\/topic\/A09\/$/);
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
});

test('every Foundation paper says how much of it is ready, and "not ready" only when nothing is', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await createLearner(page);

  // The message shows only while a paper has no topic pack yet.
  const notReady = 'This paper is not ready here yet.';
  for (const id of ['P01', 'P04'] as const) {
    const ready = outlineTopicIds(id).length;
    const planned = plannedTopics(id);
    await page.goto(`/paper/${id.toLowerCase()}/`);
    await expect(page.getByRole('heading', { level: 1, name: courseTitle(id) })).toBeVisible();
    await expect(page.getByText(`${modulesOf(id).length} modules · ${ready} of ${planned} topics ready to learn`)).toBeVisible();
    await expect(page.getByText(notReady)).toHaveCount(ready === 0 ? 1 : 0);
    await expect(page.getByText(`Showing ${planned} of ${planned} topics`)).toBeVisible();
    await expectNoHorizontalScroll(page);
  }
});

test('first two levels are unlocked', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await createLearner(page);
  await page.goto('/topic/A09/');
  await expect(page.getByText(topicSummary('A09'))).toBeVisible();

  const ladder = page.getByRole('list', { name: `Levels in ${topicTitle('A09')}` });
  const items = ladder.getByRole('listitem');
  await expect(items).toHaveCount(topicOf('A09').levels.length);

  const first = items.nth(0).getByRole('link');
  const second = items.nth(1).getByRole('link');
  await expect(first).toHaveAttribute('href', '/play/?level=A09.L01');
  await expect(second).toHaveAttribute('href', '/play/?level=A09.L02');
  await expect(first).toContainText('Lesson');
  await expect(first).toContainText('Unlocked');
  await expect(second).toContainText('Cards');
  await expect(page.getByRole('link', { name: `Back to ${courseTitle('P02')}` })).toHaveAttribute('href', '/paper/p02/');
  await expect(page.getByRole('link', { name: 'Open the quick sheet' })).toHaveAttribute('href', '/topic/A09/sheet/');
  await expect(page.getByText('Resume', { exact: true })).toHaveCount(0);
  await expectNoHorizontalScroll(page);
});

test('locked levels are not navigable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/');
  await createLearner(page);
  await page.goto('/topic/Q05/');

  const ladder = page.getByRole('list', { name: `Levels in ${topicTitle('Q05')}` });
  const items = ladder.getByRole('listitem');
  const levels = topicOf('Q05').levels.length;
  await expect(items).toHaveCount(levels);
  await expect(ladder.getByRole('link')).toHaveCount(2);

  for (let i = 2; i < levels; i += 1) {
    const locked = items.nth(i);
    await expect(locked.getByRole('link')).toHaveCount(0);
    await expect(locked).toContainText('Locked: pass the previous level first');
  }

  // Tapping a locked rung goes nowhere.
  const url = page.url();
  await items.nth(2).click();
  await expect(page).toHaveURL(url);
  await expectNoHorizontalScroll(page);
});

test('ladder shows passed levels with their stars and the next unlocked', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seedLearner(page, { events: [passed('A09.L01'), passed('A09.L02'), passed('A09.L03', 2)] });
  await page.goto('/topic/A09/');

  const items = page.getByRole('list', { name: `Levels in ${topicTitle('A09')}` }).getByRole('listitem');
  await expect(items).toHaveCount(topicOf('A09').levels.length);
  // Lessons and cards earn one star; a question level earns up to three.
  for (const [i, stars] of ['1 of 1 star', '1 of 1 star', '2 of 3 stars'].entries()) {
    await expect(items.nth(i)).toContainText('Passed');
    await expect(items.nth(i)).toContainText(stars);
    await expect(items.nth(i).getByRole('link')).toHaveCount(1);
  }
  // The level after the last pass is open; the one beyond it is locked.
  await expect(items.nth(3).getByRole('link')).toHaveCount(1);
  await expect(items.nth(3)).not.toContainText('Passed');
  await expect(items.nth(4).getByRole('link')).toHaveCount(0);
  await expect(items.nth(4)).toContainText('Locked: pass the previous level first');
  await expectNoHorizontalScroll(page);
});
