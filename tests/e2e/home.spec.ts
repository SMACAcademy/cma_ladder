import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { EXAM_TERMS, sittingLabel } from '../../src/content/exams';
import {
  atLocalNoon,
  COMBINATIONS,
  courseTitle,
  expectNoHorizontalScroll,
  firstTopicOf,
  greeting,
  handedInFullMock,
  levelTitle,
  outlineTopicIds,
  paperName,
  passed,
  readStore,
  saveLook,
  seedLearner,
  startsWith,
  topicOf,
} from './helpers';

/** The first written topics of Papers 3 and 1, where a learner new to the paper starts. */
const FIRST_Q = firstTopicOf('P03');
const FIRST_L = firstTopicOf('P01');

/** An xp event at noon `daysBack` days ago. */
const xpOn = (daysBack: number, amount = 12) => ({ type: 'xp', at: atLocalNoon(daysBack), payload: { amount, reason: 'answer' } });

test('home shows the days studied, the week chart and the rank', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  // 14 days x 12 xp = 168 xp.
  await seedLearner(page, { courseId: 'P02', events: Array.from({ length: 14 }, (_, i) => xpOn(i + 1)) });
  await page.goto('/');
  const today = page.getByRole('region', { name: 'Today' });
  await expect(today.getByText('days studied')).toBeVisible();
  await expect(today.getByText('14', { exact: true })).toBeVisible();
  await expect(today.getByText('Aspirant')).toBeVisible();
  await expect(today.getByText('332 XP to Learner')).toBeVisible();
  await expect(today.getByRole('progressbar', { name: 'Progress to Learner' })).toBeVisible();
  const table = today.getByRole('table', { name: 'XP in the last 7 days' });
  await expect(table.getByRole('row')).toHaveCount(8);
  await expect(table.getByRole('row').nth(6)).toContainText('12');
  await expect(table.getByRole('row').nth(7)).toContainText(new Date().toLocaleDateString('en-US', { weekday: 'short' }));
  await expect(today.getByText('This week: 72 XP')).toBeVisible();
  await expectNoHorizontalScroll(page);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('the week chart in dark mode at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seedLearner(page, { courseId: 'P02', events: Array.from({ length: 14 }, (_, i) => xpOn(i + 1)) });
  await page.goto('/');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  const today = page.getByRole('region', { name: 'Today' });
  await expect(today.getByText('This week: 72 XP')).toBeVisible();
  await expect(today.getByRole('table', { name: 'XP in the last 7 days' }).getByRole('row').nth(7)).toContainText('Today');
  await expectNoHorizontalScroll(page);
  const results = await new AxeBuilder({ page }).include('main').analyze();
  expect(results.violations).toEqual([]);
});

/** A wrong attempt on a question of the depreciation topic, as stored by an earlier session. */
const wrong = (n: number) => ({
  type: 'attempt',
  at: Date.now() - n * 60_000,
  payload: {
    sessionId: 'seed-session',
    levelId: 'A09.L03',
    questionId: `hw:A09:0${n}`,
    templateId: 'hw',
    topicId: 'A09',
    conceptId: 'c1',
    kind: 'tf',
    difficulty: 'easy',
    response: { kind: 'tf', value: true },
    result: { correct: false, score: 0, maxScore: 2 },
    hintsUsed: 0,
    ms: 1000,
  },
});

test('home shows the next step for mistakes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seedLearner(page, { courseId: 'P02', events: [wrong(1), wrong(2), wrong(3), wrong(4)] });
  await page.goto('/');
  const next = page.getByRole('region', { name: 'Next step' });
  await expect(next).toContainText('4 mistakes waiting. Put them right while they are fresh.');
  await expect(next.getByRole('link')).toHaveCount(1);
  await next.getByRole('link', { name: 'Review mistakes' }).click();
  await expect(page).toHaveURL(/\/mistakes\/$/);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`the next step card at 320 px in ${scheme} mode`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await seedLearner(page, { courseId: 'P02', events: [wrong(1), wrong(2), wrong(3), wrong(4)] });
    await page.goto('/');
    await page.emulateMedia({ colorScheme: scheme });
    await expect(page.locator('html')).toHaveAttribute('data-theme', scheme);
    const next = page.getByRole('region', { name: 'Next step' });
    await expect(next).toContainText('4 mistakes waiting');
    await expectNoHorizontalScroll(page);
    const results = await new AxeBuilder({ page }).include('[aria-labelledby]').analyze();
    expect(results.violations).toEqual([]);
  });
}

/** An answer to a question of `topicId` in `courseId`, as stored by an earlier session. */
const answer = (courseId: 'P02' | 'P01' | 'P03', topicId: string, n: number, correct: boolean) => ({
  type: 'attempt',
  courseId,
  at: Date.now() - (10 - n) * 60_000,
  payload: {
    sessionId: `seed-${topicId}`,
    levelId: `${topicId}.L03`,
    questionId: `hw:${topicId}:0${n}`,
    templateId: 'hw',
    topicId,
    conceptId: 'c1',
    kind: 'tf',
    difficulty: 'easy',
    response: { kind: 'tf', value: true },
    result: { correct, score: correct ? 2 : 0, maxScore: 2 },
    hintsUsed: 0,
    ms: 1000,
  },
});

/** Answers in Papers 2 and 3, a level passed in Paper 2 and two open mistakes in Paper 1. */
const DASHBOARD = [
  answer('P02', 'A06', 1, true),
  answer('P03', 'Q05', 2, true),
  answer('P01', 'L02', 3, false),
  answer('P01', 'L02', 4, false),
  { ...passed('A06.L03', 2), at: Date.now() - 60_000 },
];

type Watched = { __watch: { plays: number; sawSwitch: boolean } };

/**
 * From now on, counts the history entries pushed or replaced towards a level, and notes whether
 * "Switch your paper" is ever shown.
 */
async function watchNavigation(page: Page): Promise<void> {
  await page.evaluate(() => {
    const watch = { plays: 0, sawSwitch: false };
    (window as unknown as Watched).__watch = watch;
    for (const method of ['pushState', 'replaceState'] as const) {
      const original = history[method].bind(history);
      history[method] = (data, unused, url) => {
        if (String(url ?? '').includes('/play/')) watch.plays += 1;
        original(data, unused, url);
      };
    }
    new MutationObserver(() => {
      if (document.body.innerText.includes('Switch your paper')) watch.sawSwitch = true;
    }).observe(document.body, { subtree: true, childList: true, characterData: true });
  });
}

/**
 * Holds a write transaction on the app's database for `ms`, so a paper switch started meanwhile is
 * stored only afterwards: what the page does while a switch is still running shows.
 */
async function holdStore(page: Page, ms: number): Promise<void> {
  await page.evaluate(
    (hold) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('cma-ladder');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const until = Date.now() + hold;
          const learners = open.result.transaction(['learners', 'events'], 'readwrite').objectStore('learners');
          const spin = () => {
            if (Date.now() < until) learners.count().onsuccess = spin;
          };
          spin();
          resolve();
        };
      }),
    ms,
  );
}

const switchesStored = async (page: Page) =>
  (await readStore<{ type: string }>(page, 'events')).filter((e) => e.type === 'course_switched').length;

const PAPERS = { P01: paperName('P01'), P02: paperName('P02'), P03: paperName('P03'), P04: paperName('P04') } as const;

test.describe('home as a wide dashboard', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== 'laptop', 'The wide dashboard is laid out from 1024 px.');
  });

  test('greets, sums up and shows every paper with what is waiting', async ({ page }) => {
    await seedLearner(page, { courseId: 'P02', events: DASHBOARD });
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main.getByRole('heading', { level: 1, name: greeting() })).toBeVisible();

    await expect(main.getByRole('term')).toHaveText(['XP', 'Days studied', 'Questions', 'Accuracy', 'Avg mastery']);
    await expect(main.getByRole('definition').nth(2)).toHaveText('4');
    await expect(main.getByRole('definition').nth(3)).toHaveText('50%');

    const papers = main.getByRole('region', { name: 'Your papers' });
    await expect(papers.getByRole('article')).toHaveCount(4);
    for (const name of Object.values(PAPERS)) await expect(papers.getByRole('article', { name, exact: true })).toBeVisible();
    await expect(papers.getByRole('article', { name: PAPERS.P01 })).toContainText('2 mistakes');
    await expect(papers.getByRole('article', { name: PAPERS.P02 })).toContainText('Current paper');
    await expect(papers.getByRole('article', { name: PAPERS.P03 })).not.toContainText('Current paper');
    // A paper not begun offers Start; one begun offers Continue. Which papers have topics comes from the outline.
    const economics = papers.getByRole('article', { name: PAPERS.P04 });
    const written = outlineTopicIds('P04').length > 0;
    await expect(economics).toContainText(written ? 'Not started' : 'Not written yet');
    await expect(economics.getByRole('link', { name: `Start in ${courseTitle('P04')}` })).toHaveCount(written ? 1 : 0);
    await expect(papers.getByRole('article', { name: PAPERS.P03 }).getByRole('link', { name: `Continue in ${courseTitle('P03')}` })).toBeVisible();

    await expect(main.getByRole('region', { name: 'Next step' })).toBeVisible();
    await expect(main.getByRole('region', { name: 'Today' })).toContainText('Daily mission');
    await expect(main.getByRole('region', { name: 'Quick actions' }).getByRole('link')).toHaveCount(6);
    await expect(main.getByRole('region', { name: 'This week' })).toBeVisible();
    const recent = main.getByRole('region', { name: 'Recent activity' });
    await expect(recent.getByRole('listitem').first()).toContainText(`${topicOf('A06').title} · ${levelTitle('A06.L03')}`);
    await expect(main.getByRole('link', { name: 'Your progress' })).toHaveAttribute('href', '/progress/');
  });

  test('before anything is answered, shows the next step and the method, and no figures', async ({ page }) => {
    await seedLearner(page, { courseId: 'P02' });
    await page.goto('/');
    const main = page.getByRole('main');
    await expect(main.getByRole('region').first()).toHaveAccessibleName('Next step');
    await expect(main.getByRole('region', { name: 'How you get there' }).getByRole('listitem')).toHaveCount(4);
    await expect(main.getByRole('region', { name: 'How you get there' }).getByRole('link')).toHaveAttribute('href', '/journey/');
    await expect(main.getByRole('region', { name: 'Your papers' }).getByRole('article')).toHaveCount(4);
    // No tiles, readiness, charts or activity until there is something in them.
    await expect(main.getByRole('term')).toHaveCount(0);
    for (const name of ['Today', 'Exam readiness', 'Quick actions', 'This week', 'Recent activity']) {
      await expect(main.getByRole('region', { name })).toHaveCount(0);
    }
  });

  test('Continue on another paper makes it current and opens its next level', async ({ page }) => {
    await seedLearner(page, { courseId: 'P02', events: DASHBOARD });
    await page.goto('/');
    const papers = page.getByRole('main').getByRole('region', { name: 'Your papers' });
    await papers.getByRole('article', { name: PAPERS.P03 }).getByRole('link', { name: /^Continue/ }).click();
    await expect(page).toHaveURL(`/play/?level=${FIRST_Q.level.id}`);
    await page.goto('/');
    await expect(papers.getByRole('button', { name: startsWith(courseTitle('P03')) })).toHaveAttribute('aria-pressed', 'true');
    await expect(papers.getByRole('button', { name: startsWith(courseTitle('P02')) })).toHaveAttribute('aria-pressed', 'false');
  });

  test('a double click on Continue switches once and opens the level once', async ({ page }) => {
    await seedLearner(page, { courseId: 'P02', events: DASHBOARD });
    await page.goto('/');
    const papers = page.getByRole('main').getByRole('region', { name: 'Your papers' });
    await expect(papers.getByRole('article')).toHaveCount(4);
    await watchNavigation(page);
    await holdStore(page, 1500);
    await papers.getByRole('article', { name: PAPERS.P03 }).getByRole('link', { name: /^Continue/ }).dblclick();
    await expect(page).toHaveURL(`/play/?level=${FIRST_Q.level.id}`);
    await expect(page.getByRole('heading', { level: 1, name: FIRST_Q.level.title })).toBeVisible();
    expect(await switchesStored(page)).toBe(1);
    expect(await page.evaluate(() => (window as unknown as Watched).__watch)).toEqual({ plays: 1, sawSwitch: false });
  });

  test('Continue on one paper and then quickly on another opens only the last', async ({ page }) => {
    await seedLearner(page, { courseId: 'P02', events: DASHBOARD });
    await page.goto('/');
    const papers = page.getByRole('main').getByRole('region', { name: 'Your papers' });
    await expect(papers.getByRole('article')).toHaveCount(4);
    await watchNavigation(page);
    // Both clicks land before the first switch is stored.
    await holdStore(page, 1500);
    const continueOn = (name: string) => papers.getByRole('article', { name }).getByRole('link', { name: /^Continue/ });
    const quant = await continueOn(PAPERS.P03).elementHandle();
    const laws = await continueOn(PAPERS.P01).elementHandle();
    await page.evaluate(([q, l]) => {
      (q as HTMLElement).click();
      (l as HTMLElement).click();
    }, [quant, laws] as const);
    await expect(page).toHaveURL(`/play/?level=${FIRST_L.level.id}`);
    await expect(page.getByRole('heading', { level: 1, name: FIRST_L.level.title })).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as Watched).__watch)).toEqual({ plays: 1, sawSwitch: false });
    expect((await readStore<{ courseId: string }>(page, 'learners')).map((l) => l.courseId)).toEqual(['P01']);
  });

  test('names the chosen exam term and its next official date', async ({ page }) => {
    // 23 December 2026: both dates of the June 2027 term are still to come.
    await page.clock.setFixedTime(new Date(2026, 11, 23, 12));
    await seedLearner(page, { courseId: 'P02' });
    await page.goto('/');
    const main = page.getByRole('main');
    const setTerm = main.getByRole('link', { name: 'Set your exam term' });
    await expect(setTerm).toHaveAttribute('href', '/settings/');
    await setTerm.click();
    await expect(page).toHaveURL(/\/settings\/$/);
    const term = main.getByRole('group', { name: 'Exam term' }).getByRole('radio', { name: sittingLabel(EXAM_TERMS[0]!) });
    await expect(term).toHaveAccessibleName('June 2027');
    await term.check();
    await expect(term).toBeChecked();
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Home' }).click();
    await expect(main.getByText('June 2027: dates to be announced')).toBeVisible();
    await expect(main.getByRole('link', { name: 'Register by 31 January (39 days)' })).toHaveAttribute('href', '/journey/');

    // Once registration has closed, the exam form is next.
    await page.clock.setFixedTime(new Date(2027, 1, 1, 12));
    await page.reload();
    await expect(main.getByRole('link', { name: 'Send the exam form by 10 April (68 days)' })).toBeVisible();
  });

  test('at 1100 px the papers sit in two columns without horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 1100, height: 800 });
    await seedLearner(page, { courseId: 'P02', events: DASHBOARD });
    await page.goto('/');
    const articles = page.getByRole('main').getByRole('region', { name: 'Your papers' }).getByRole('article');
    await expect(articles).toHaveCount(4);
    const lefts = await articles.evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().left)));
    expect(new Set(lefts).size).toBe(2);
    expect(lefts[0]).toBe(lefts[2]);
    expect(lefts[1]).toBe(lefts[3]);
    await expectNoHorizontalScroll(page);
  });

  for (const { skin, theme } of COMBINATIONS) {
    test(`the dashboard passes axe (${skin} ${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await saveLook(page, skin, theme, { courseId: 'P02', events: DASHBOARD });
      await page.goto('/');
      await expect(page.getByRole('main').getByRole('region', { name: 'Recent activity' }).getByRole('listitem').first()).toBeVisible();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      await expectNoHorizontalScroll(page);
      const results = await new AxeBuilder({ page }).exclude('nextjs-portal').analyze();
      expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target.join(' ')) }))).toEqual([]);
    });
  }
});

test('on a phone, home links to your progress', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await seedLearner(page, { courseId: 'P02', events: DASHBOARD });
  await page.goto('/');
  const link = page.getByRole('main').getByRole('link', { name: 'Your progress' });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', '/progress/');
  await expectNoHorizontalScroll(page);
});

/** A Paper 3 full mock with 45 of 50 right (on track) and a Paper 4 one with 35 (close to the line), both yesterday. */
const READINESS = [...handedInFullMock('P03', 45), ...handedInFullMock('P04', 35)];

test('home shows a readiness band for every paper, its status in words', async ({ page }) => {
  await seedLearner(page, { courseId: 'P02', events: READINESS });
  await page.goto('/');
  const readiness = page.getByRole('main').getByRole('region', { name: 'Exam readiness' });
  await expect(readiness).toContainText('An indicator, not a prediction');
  const papers = readiness.getByRole('listitem');
  await expect(papers).toHaveCount(4);
  // No mastery yet: 0–8. A recent full mock moves the centre to 60% of its share: 54 and 42.
  for (const [i, paper, words, band] of [
    [0, 'Paper 1', 'Below the pass line', 'Band 0–8 of 100'],
    [1, 'Paper 2', 'Below the pass line', 'Band 0–8 of 100'],
    [2, 'Paper 3', 'On track', 'Band 46–62 of 100'],
    [3, 'Paper 4', 'Close to the pass line', 'Band 34–50 of 100'],
  ] as const) {
    await expect(papers.nth(i)).toContainText(paper);
    await expect(papers.nth(i)).toContainText(words);
    await expect(papers.nth(i)).toContainText(band);
  }
  // Home leaves the coverage to the progress page.
  await expect(readiness).not.toContainText('Topics ready');
});

test.describe('readiness at 320 px passes axe', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== 'laptop', 'The width is set here; one project is enough.');
  });

  for (const { skin, theme } of COMBINATIONS) {
    test(`home and progress (${skin} ${theme})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await saveLook(page, skin, theme, { courseId: 'P02', events: READINESS });
      for (const path of ['/', '/progress/']) {
        await page.goto(path);
        const readiness = page.getByRole('main').getByRole('region', { name: 'Exam readiness' });
        await expect(readiness.getByRole('listitem').nth(2)).toContainText('On track');
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expectNoHorizontalScroll(page);
        const results = await new AxeBuilder({ page }).exclude('nextjs-portal').analyze();
        expect(results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target.join(' ')) }))).toEqual([]);
      }
    });
  }
});
