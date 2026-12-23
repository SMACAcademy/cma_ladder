import { expect, test, type Page } from '@playwright/test';
import { courseTitle, expectNoHorizontalScroll, firstTopicOf, passed, readStore, seedLearner, topicOf } from './helpers';

/** Waits until the store is open and the page answers to typing: its built HTML shows the fields before that. */
async function untilLive(page: Page): Promise<void> {
  await page.waitForFunction(() => Boolean((window as unknown as { __fl?: unknown }).__fl));
}

/** No learner has been made on this device, and opening the page made none. */
async function expectNoLearner(page: Page): Promise<void> {
  // Read only once the app has made its own database: opening it earlier would create an empty one in its place.
  await untilLive(page);
  expect(await readStore(page, 'learners')).toEqual([]);
}

test.describe('the CMA journey', () => {
  /** Types the four Foundation marks and returns the calculator's verdict. */
  async function verdict(page: Page, marks: readonly number[]) {
    const calculator = page.getByRole('region', { name: 'Did I pass? Work it out' });
    await expect(calculator.getByRole('radio', { name: 'Foundation' })).toBeChecked();
    for (const [i, mark] of marks.entries()) {
      await calculator.getByLabel(`Paper ${i + 1}: marks out of 100`).fill(String(mark));
    }
    return calculator.getByRole('status');
  }

  test('shows every stage without a learner', async ({ page }) => {
    await page.goto('/journey/');
    await expect(page.getByRole('heading', { level: 1, name: 'The CMA journey' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Dates you cannot miss' })).toBeVisible();
    // It stays here: nobody is sent away to make a learner first.
    await expect(page.getByText(/days? left|Today|Passed/).first()).toBeVisible();
    await expect(page).toHaveURL(/\/journey\/$/);
    await expectNoLearner(page);
  });

  test('one paper under 40 does not pass, and 50 in each does', async ({ page }) => {
    await page.goto('/journey/');
    await untilLive(page);
    const low = await verdict(page, [62, 45, 38, 41]);
    await expect(low.getByText('Not passed this time', { exact: true })).toBeVisible();
    await expect(low).toContainText('186 of the 200 needed. Below 40: Paper 3. 14 more in all.');
    await expect(low).toContainText('All four papers are sat again.');

    const even = await verdict(page, [50, 50, 50, 50]);
    await expect(even.getByText('Passed', { exact: true })).toBeVisible();
    await expect(even).toContainText('200 of the 200 needed.');
    await expect(even).not.toContainText('Not passed');

    // The total alone is not enough: 39 in one paper fails, whatever the others add up to.
    const uneven = await verdict(page, [90, 90, 90, 39]);
    await expect(uneven.getByText('Not passed this time', { exact: true })).toBeVisible();
    await expect(uneven).toContainText('Below 40: Paper 4.');
  });

  test('downloads the dates of the term as a calendar file', async ({ page }) => {
    // 23 December 2026: both dates of the June 2027 term are still to come.
    await page.clock.setFixedTime(new Date(2026, 11, 23, 12));
    await page.goto('/journey/');
    await untilLive(page);
    const dates = page.getByRole('region', { name: 'Dates you cannot miss' });
    await expect(dates.getByRole('radio', { name: 'June 2027' })).toBeChecked();
    await expect(dates).toContainText('39 days left');
    const started = page.waitForEvent('download');
    await dates.getByRole('button', { name: 'Add to my calendar' }).click();
    const download = await started;
    expect(download.suggestedFilename()).toBe('cma-2027-06-dates.ics');
    const chunks: Buffer[] = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk as Buffer);
    const file = Buffer.concat(chunks).toString('utf8');
    expect(file).toMatch(/^BEGIN:VCALENDAR/);
    expect(file.match(/BEGIN:VEVENT/g)).toHaveLength(2);
    expect(file).toContain('20270131');
    expect(file).toContain('20270410');
  });
});

for (const { path, heading } of [
  { path: '/journey/', heading: 'The CMA journey' },
  { path: '/which-cma/', heading: 'Indian CMA or US CMA?' },
  { path: '/updates/', heading: /^What changed for (June|December) \d{4}$/ },
]) {
  test(`${path} opens without a learner and does not scroll sideways at 375 px`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
    // Every paper of the updates page is opened, so its text counts too.
    for (const summary of await page.getByRole('main').locator('details > summary').all()) await summary.click();
    await expect(page.locator('details:not([open])')).toHaveCount(0);
    await expectNoHorizontalScroll(page);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expectNoLearner(page);
  });
}

test('/updates/#p13 opens Paper 13 and leaves the others closed', async ({ page }) => {
  await page.goto('/updates/#p13');
  const paper = page.locator('details#p13');
  await expect(paper).toHaveAttribute('open', '');
  await expect(paper.getByRole('heading', { level: 3 })).toHaveText(`Paper 13: ${courseTitle('P13')}`);
  await expect(paper.getByRole('listitem').first()).toBeVisible();
  await expect(paper).toBeInViewport();
  await expect(page.locator('details[open]')).toHaveCount(1);
});

test.describe('the Answer Desk', () => {
  const tile = (page: Page) => page.getByRole('region', { name: 'Ways to practise' }).getByRole('link', { name: 'Answer Desk', exact: true });
  const inSidebar = (page: Page) => page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Answer Desk', exact: true });
  const wide = (page: Page) => (page.viewportSize()?.width ?? 0) >= 1024;

  test('is offered in Practice to an Intermediate learner', async ({ page }) => {
    await seedLearner(page, { courseId: 'P08', groups: ['I'] });
    await page.goto('/practice/');
    await expect(tile(page)).toHaveAttribute('href', '/desk/');
    await expect(inSidebar(page)).toHaveCount(wide(page) ? 1 : 0);
  });

  test('is not offered to a Foundation learner, whose papers are all multiple choice', async ({ page }) => {
    await seedLearner(page, { courseId: 'P02' });
    await page.goto('/practice/');
    await expect(page.getByRole('region', { name: 'Ways to practise' }).getByRole('link', { name: 'Mock papers', exact: true })).toBeVisible();
    await expect(tile(page)).toHaveCount(0);
    await expect(inSidebar(page)).toHaveCount(0);
  });
});

test.describe('the request for a star', () => {
  const levels = topicOf(firstTopicOf('P01').id).levels.map((l) => l.id);
  const ask = (page: Page) => page.getByRole('region', { name: /levels passed\. Is this helping\?$/ });
  const answered = async (page: Page) => {
    await expect
      .poll(() =>
        page.evaluate(
          () =>
            new Promise((resolve, reject) => {
              const open = indexedDB.open('cma-ladder');
              open.onerror = () => reject(open.error);
              open.onsuccess = () => {
                const all = open.result.transaction('settings').objectStore('settings').getAll();
                all.onerror = () => reject(all.error);
                all.onsuccess = () => resolve(JSON.stringify(all.result).includes('"starAskDone":true'));
              };
            }),
        ),
      )
      .toBe(true);
  };

  test('waits for the third level passed', async ({ page }) => {
    await seedLearner(page, { courseId: 'P01', events: levels.slice(0, 2).map((id) => passed(id)) });
    await page.goto('/');
    await expect(page.getByRole('region', { name: 'Your papers' })).toBeVisible();
    await expect(ask(page)).toHaveCount(0);
  });

  test('appears after three, and once answered never again', async ({ page }) => {
    await seedLearner(page, { courseId: 'P01', events: levels.slice(0, 3).map((id) => passed(id)) });
    await page.goto('/');
    await expect(ask(page)).toHaveAccessibleName('3 levels passed. Is this helping?');
    // Left alone, it is still there next time.
    await page.reload();
    await expect(ask(page).getByRole('link', { name: /^Give it a star/ })).toHaveAttribute('href', /^https:\/\/github\.com\//);

    await ask(page).getByRole('button', { name: 'No, thanks' }).click();
    await expect(ask(page)).toHaveCount(0);
    await answered(page);
    await page.reload();
    await expect(page.getByRole('region', { name: 'Your papers' })).toBeVisible();
    await expect(ask(page)).toHaveCount(0);

    // Nor for another learner on this device, with more levels passed.
    await seedLearner(page, { nickname: 'Ravi', courseId: 'P01', events: levels.slice(0, 5).map((id) => passed(id)) });
    await page.goto('/');
    await expect(page.getByRole('region', { name: 'Your papers' })).toBeVisible();
    await expect(ask(page)).toHaveCount(0);
  });
});
