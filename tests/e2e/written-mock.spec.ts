import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { expectNoHorizontalScroll, readStore, seedLearner, type Fixture } from './helpers';

const intermediate = { courseId: 'P08' } as unknown as Fixture;
type Row = { type: string; payload: Record<string, unknown> };

const rows = async (page: Page, type: string) => (await readStore<Row>(page, 'events')).filter((e) => e.type === type).map((e) => e.payload);

async function accessible(page: Page): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0]?.html}`)).toEqual([]);
}

test('a whole Intermediate paper: choices, written questions, then the learner’s own marks', async ({ page }) => {
  await seedLearner(page, intermediate);
  await page.goto('/mock/');
  await expect(page.getByRole('radio', { name: /Paper 8/ })).toBeChecked();
  await expect(page.getByText('15 multiple-choice questions, then 5 of 7 written questions · 3 hours')).toBeVisible();
  await page.getByRole('button', { name: 'Start full paper' }).click();

  // Question 1: the choices.
  await expect(page.getByRole('heading', { name: 'Question 1 (1 of 15)' })).toBeFocused();
  await expect(page.getByRole('timer')).toContainText('2:59:');
  await page.keyboard.press('a');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { name: 'Question 1 (2 of 15)' })).toBeFocused();

  // The written questions show no answers, and the paper's keys leave the choices alone.
  await page.getByRole('button', { name: 'Written questions' }).click();
  await expect(page.getByRole('heading', { name: 'Question 2 · 14 marks' })).toBeFocused();
  await expect(page.getByText('Answer any 5 of these 7 questions')).toBeVisible();
  await expect(page.getByRole('region', { name: /^Part [12]$/ })).toHaveCount(2);
  await expect(page.getByText(/Our answer/)).toHaveCount(0);
  await expectNoHorizontalScroll(page);
  await accessible(page);
  await page.keyboard.press('b');
  await page.getByRole('navigation', { name: 'Written questions' }).getByRole('button', { name: 'Question 8' }).click();
  await expect(page.getByRole('heading', { name: 'Question 8 · 14 marks' })).toBeFocused();
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Question 1: choices' }).click();
  await expect(page.getByRole('heading', { name: 'Question 1 (2 of 15)' })).toBeFocused();
  await expect(page.getByRole('radio', { checked: true })).toHaveCount(0);

  await page.getByRole('button', { name: 'Submit', exact: true }).click();
  await expect(page.getByText('Keep your written answers beside you')).toBeVisible();
  await page.getByRole('button', { name: 'Submit paper' }).click();

  // The result asks for the learner's marks, and the total follows them.
  await expect(page.getByText(/^\d+ of 100 marks so far$/)).toBeVisible();
  await expect(page.getByText('0 of 5 answers marked')).toBeVisible();
  await expect(page.getByText(/Pass line/)).toHaveCount(0);
  const choices = (await rows(page, 'attempt')).filter((a) => (a.result as { correct: boolean }).correct).length * 2;
  for (const n of [2, 3, 4, 5, 6]) {
    const question = page.locator('details').nth(n - 2);
    await question.locator('summary').click();
    await expect(question.getByRole('checkbox').first()).toBeVisible();
    for (const box of await question.getByRole('checkbox').all()) await box.check();
    if (n === 2) {
      await expectNoHorizontalScroll(page);
      await accessible(page);
    }
    await question.getByRole('button', { name: `Save 14 of 14 marks for question ${n}` }).click();
    await expect(page.getByText(`${n - 1} of 5 answers marked`)).toBeVisible();
    await question.locator('summary').click();
  }
  await expect(page.getByText(`${choices + 70} of 100 marks`, { exact: true })).toBeVisible();
  await expect(page.getByText(/Pass line: 40 of 100/)).toBeVisible();
  const last = page.locator('details').nth(6);
  await last.locator('summary').click();
  await expect(last.getByText('all the exam counts')).toBeVisible();
  await expect(last.getByRole('checkbox').first()).toBeDisabled();

  // The marks can be corrected, and stay after a reload and in the history.
  const second = page.locator('details').first();
  await second.locator('summary').click();
  const steps = second.getByRole('checkbox');
  await expect(steps.first()).toBeVisible();
  for (const box of await steps.all()) await box.uncheck();
  await second.getByRole('button', { name: 'Save 0 of 14 marks for question 2' }).click();
  await expect(page.getByText(`${choices + 56} of 100 marks`, { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText(`${choices + 56} of 100 marks`, { exact: true })).toBeVisible();
  expect(await rows(page, 'mock_written')).toHaveLength(6);
  await page.goto('/mock/');
  await expect(page.getByText(`${choices + 56} of 100 marks (${choices + 56}%)`)).toBeVisible();
  await expect(page.getByText('5 of 5 written answers marked')).toBeVisible();
  await page.goto('/progress/');
  await expect(page.getByText(`${choices + 56} of 100 marks`, { exact: true }).first()).toBeVisible();
});

test('a unit of 14 marks fills a question of the paper alone', async ({ page }) => {
  await seedLearner(page, { courseId: 'P06' } as unknown as Fixture);
  await page.goto('/mock/');
  await expect(page.getByRole('radio', { name: /Paper 6/ })).toBeChecked();
  // Papers are drawn at random, and nearly all hold a whole question; a few tries always find one.
  for (let paper = 0; ; paper += 1) {
    await page.getByRole('button', { name: 'Start full paper' }).click();
    await page.getByRole('button', { name: 'Written questions' }).click();
    await expect(page.getByRole('heading', { name: 'Question 2 · 14 marks' })).toBeFocused();
    const written = (await rows(page, 'mock_started')).at(-1)?.written as { parts: unknown[] }[];
    const alone = written.findIndex((q) => q.parts.length === 1);
    if (alone < 0 && paper < 5) {
      await page.getByRole('button', { name: 'Question 1: choices' }).click();
      await page.getByRole('button', { name: 'Submit', exact: true }).click();
      await page.getByRole('button', { name: 'Submit paper' }).click();
      await expect(page.getByText(/of 100 marks so far$/)).toBeVisible();
      await page.goto('/mock/');
      continue;
    }
    const number = alone + 2;
    if (number > 2) await page.getByRole('navigation', { name: 'Written questions' }).getByRole('button', { name: `Question ${number}` }).click();
    await expect(page.getByRole('region', { name: 'The question', exact: true })).toContainText('14 marks');
    await expect(page.getByRole('region', { name: /^Part/ })).toHaveCount(0);
    await expectNoHorizontalScroll(page);
    await page.getByRole('button', { name: 'Question 1: choices' }).click();
    await page.getByRole('button', { name: 'Submit', exact: true }).click();
    await page.getByRole('button', { name: 'Submit paper' }).click();
    const question = page.locator('details').nth(alone);
    await question.locator('summary').click();
    await expect(question.getByRole('heading', { name: 'Our answer to the question', exact: true })).toBeVisible();
    for (const box of await question.getByRole('checkbox').all()) await box.check();
    await expect(question.getByRole('button', { name: `Save 14 of 14 marks for question ${number}` })).toBeEnabled();
    return;
  }
});

test('a Foundation learner sees Foundation papers only', async ({ page }) => {
  await seedLearner(page, { courseId: 'P03' });
  await page.goto('/mock/');
  await expect(page.getByRole('radio')).toHaveCount(4);
  await expect(page.getByRole('radio', { name: /Paper 8/ })).toHaveCount(0);
});
