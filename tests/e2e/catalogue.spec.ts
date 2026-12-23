import { expect, test, type Page } from '@playwright/test';
import { PAPER_IDS } from '../../src/content/courseMap';
import { modulesOf } from '../../src/content/syllabus';
import {
  courseTitle,
  expectNoHorizontalScroll,
  firstTopicOf,
  openSession,
  outlineTopicIds,
  passed,
  plannedTopics,
  readStore,
  seedLearner,
  startsWith,
  topicOf,
} from './helpers';

const storedCourses = async (page: Page) => (await readStore<{ courseId: string }>(page, 'learners')).map((l) => l.courseId);
const switchesStored = async (page: Page) =>
  (await readStore<{ type: string }>(page, 'events')).filter((e) => e.type === 'course_switched').length;

test('switch paper from home', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seedLearner(page, {
    courseId: 'P02',
    events: [passed('A09.L01'), openSession('A09.L03', ['q1', 'q2', 'q3'])],
  });
  await page.goto('/');

  const papers = page.getByRole('region', { name: 'Your papers' });
  const accounting = papers.getByRole('button', { name: startsWith(courseTitle('P02')) });
  const quant = papers.getByRole('button', { name: startsWith(courseTitle('P03')) });
  await expect(papers.getByRole('button')).toHaveCount(4);
  await expect(accounting).toHaveAttribute('aria-pressed', 'true');
  await expect(accounting).toContainText(`1 of ${plannedTopics('P02')} topics started`);
  await expect(quant).toHaveAttribute('aria-pressed', 'false');
  await expect(quant).toContainText(`0 of ${plannedTopics('P03')} topics started`);
  await expect(quant).toContainText('0% mastery');
  await expect(page.getByText('Pick up where you left off')).toBeVisible();
  await expectNoHorizontalScroll(page);

  // One tap switches paper and stays on Home.
  await quant.click();
  await expect(quant).toHaveAttribute('aria-pressed', 'true');
  await expect(accounting).toHaveAttribute('aria-pressed', 'false');
  await expect(page).toHaveURL(/^https?:\/\/[^/]+\/$/);
  await expect(page.getByRole('region', { name: 'Next step' })).toContainText(firstTopicOf('P03').title);
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Learn' }).click();
  await expect(page).toHaveURL(/\/paper\/p03\/$/);

  // Back on Paper 2, the unfinished run is still there to resume.
  await page.goto('/');
  await papers.getByRole('button', { name: startsWith(courseTitle('P02')) }).click();
  await expect(papers.getByRole('button', { name: startsWith(courseTitle('P02')) })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Pick up where you left off')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Resume' })).toHaveAttribute('href', '/play/?level=A09.L03');

  // A quick double tap (to Paper 3 and straight back) ends on Paper 2.
  await quant.click();
  await papers.getByRole('button', { name: startsWith(courseTitle('P02')) }).click();
  await expect(papers.getByRole('button', { name: startsWith(courseTitle('P02')) })).toHaveAttribute('aria-pressed', 'true');
  // The tiles update at once; wait until both queued switches are stored before reloading.
  await expect.poll(() => switchesStored(page)).toBe(4);
  expect(await storedCourses(page)).toEqual(['P02']);
  await page.reload();
  await expect(papers.getByRole('button', { name: startsWith(courseTitle('P02')) })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('link', { name: 'Resume' })).toHaveAttribute('href', '/play/?level=A09.L03');
});

test("another paper's topic shows that paper's progress", async ({ page }) => {
  // Q05's lesson was passed on Paper 3; the learner is now on Paper 2.
  await seedLearner(page, { courseId: 'P02', events: [{ ...passed('Q05.L01', 1), courseId: 'P03' }] });

  await page.goto('/paper/p03/');
  const q05 = topicOf('Q05');
  const card = page.getByRole('listitem').filter({ has: page.getByRole('link', { name: q05.title, exact: true }) });
  await expect(card.getByText(`1 of ${q05.levels.length} levels passed`)).toBeVisible();
  await expect(page.getByRole('main').getByText(/^1 of \d+ levels passed$/)).toHaveCount(1);

  await page.goto('/topic/Q05/');
  const rungs = page.getByRole('list', { name: `Levels in ${q05.title}` }).getByRole('listitem');
  await expect(rungs.nth(0)).toContainText('Passed');
  await expect(rungs.nth(0)).toContainText('1 of 1 star');
});

test('catalogue search finds depreciation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seedLearner(page, { events: [passed('A09.L01')] });
  await page.goto('/paper/p02/');
  const total = plannedTopics('P02');
  const topic = topicOf('A09');
  const modules = modulesOf('P02');
  await expect(page.getByRole('heading', { level: 1, name: courseTitle('P02') })).toBeVisible();
  await expect(page.getByText(`Showing ${total} of ${total} topics`)).toBeVisible();

  // The / key focuses the search box.
  const search = page.getByRole('searchbox', { name: 'Search topics' });
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await page.keyboard.press('/');
  await expect(search).toBeFocused();
  await page.keyboard.type('depreciation');
  await expect(search).toHaveValue('depreciation');

  await expect(page.getByText(`Showing 1 of ${total} topics`)).toBeVisible();
  const unit = page.getByRole('region', { name: topic.moduleTitle });
  await expect(unit.getByRole('link', { name: topic.title })).toHaveAttribute('href', '/topic/A09/');
  await expect(unit.getByText(`1 of ${topic.levels.length} levels passed`)).toBeVisible();
  // A module with no match is left out.
  await expect(page.locator('main h2[id^="unit-"]')).toHaveText(new RegExp(`^Module \\d+ ${topic.moduleTitle}$`));

  // A09 is started, so "Not started" hides it.
  const filters = page.getByRole('group', { name: 'Show topics' });
  await filters.getByRole('button', { name: 'Not started' }).click();
  await expect(filters.getByRole('button', { name: 'Not started' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('heading', { name: 'No topics match' })).toBeVisible();
  await page.getByRole('button', { name: 'Show all topics' }).click();
  await expect(search).toHaveValue('');
  await expect(page.getByText(`Showing ${total} of ${total} topics`)).toBeVisible();
  for (const m of modules) await expect(page.getByRole('region', { name: m.title })).toBeVisible();

  await filters.getByRole('button', { name: 'In progress' }).click();
  await expect(page.getByText(`Showing 1 of ${total} topics`)).toBeVisible();
  await expectNoHorizontalScroll(page);
});

/** A paper with topics to learn and modules still to come, for as long as there is one. */
const PARTLY_WRITTEN = PAPER_IDS.find((id) => {
  const written = new Set(outlineTopicIds(id));
  return written.size > 0 && modulesOf(id).some((m) => m.topics.length === 0 || m.topics.some((t) => !written.has(t.id)));
});

test('a paper lists its official modules with their weights, and topics not written yet are not links', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seedLearner(page);
  const main = page.getByRole('main');

  for (const id of ['P02', ...(PARTLY_WRITTEN ? [PARTLY_WRITTEN] : [])] as const) {
    await page.goto(`/paper/${id.toLowerCase()}/`);
    await expect(page.getByRole('heading', { level: 1, name: courseTitle(id) })).toBeVisible();
    const written = new Set(outlineTopicIds(id));
    for (const m of modulesOf(id)) {
      const section = page.getByRole('region', { name: `Module ${m.no} ${m.title}`, exact: true });
      await expect(section.getByText(`${m.blockWeight}% of the marks`)).toBeVisible();
      await expect(section.getByRole('listitem')).toHaveCount(m.topics.length);
      const ready = m.topics.filter((t) => written.has(t.id)).length;
      await expect(section.getByRole('link')).toHaveCount(ready);
      // Each topic still to come says so; a module with none planned says it once.
      await expect(section.getByText('Not written yet', { exact: true })).toHaveCount(m.topics.length === 0 ? 1 : m.topics.length - ready);
    }
    // Only topics with a pack link to a ladder.
    await expect(main.locator('a[href^="/topic/"]')).toHaveCount(written.size);
    await expectNoHorizontalScroll(page);
  }
});

test('a paper with nothing written shows its whole syllabus with the weights and no links', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  const id = 'P19';
  test.skip(outlineTopicIds(id).length > 0, `Paper 19 has topics now.`);
  await seedLearner(page, { courseId: id });
  await page.goto('/paper/p19/');
  await expect(page.getByRole('heading', { level: 1, name: courseTitle(id) })).toBeVisible();
  await expect(page.getByText('This paper is not ready here yet.')).toBeVisible();
  await expect(page.locator('main h2[id^="unit-"]')).toHaveText(modulesOf(id).map((m) => `Module ${m.no} ${m.title}`));
  await expect(page.getByText('Not written yet', { exact: true })).toHaveCount(modulesOf(id).length);
  await expect(page.locator('main a[href^="/topic/"]')).toHaveCount(0);
  await expectNoHorizontalScroll(page);
});
