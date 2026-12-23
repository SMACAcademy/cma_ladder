import { expect, test } from '@playwright/test';
import { courseTitle, createLearner, greeting, passed, plannedTopics, seedLearner, startsWith } from './helpers';

test('switching learners switches progress', async ({ page }) => {
  await seedLearner(page, { events: [passed('A09.L01'), passed('A09.L02')] });
  await page.goto('/learners/');
  await page.getByRole('button', { name: 'Add a learner' }).click();
  await createLearner(page, 'Ravi');
  const accounting = page.getByRole('region', { name: 'Your papers' }).getByRole('button', { name: startsWith(courseTitle('P02')) });
  await expect(accounting).toContainText(`0 of ${plannedTopics('P02')} topics started`);

  await page.goto('/learners/');
  await page.getByRole('button', { name: 'Switch to Asha' }).click();
  await expect(page.getByRole('heading', { level: 1, name: greeting() })).toBeVisible();
  await expect(accounting).toContainText(`1 of ${plannedTopics('P02')} topics started`);

  // The choice is remembered.
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: greeting() })).toBeVisible();
});

test('delete learner requires typing nickname', async ({ page }) => {
  await seedLearner(page, { events: [passed('A09.L01')] });
  await page.goto('/learners/');
  await page.getByRole('button', { name: 'Add a learner' }).click();
  await createLearner(page, 'Ravi');

  await page.goto('/learners/');
  await page.getByRole('button', { name: 'Delete Asha' }).click();
  const sheet = page.getByRole('dialog', { name: 'Delete Asha?' });
  const confirm = sheet.getByRole('button', { name: 'Delete learner' });
  const typed = sheet.getByLabel('Type Asha to confirm');
  await expect(confirm).toBeDisabled();

  await typed.fill('Ash');
  await expect(confirm).toBeDisabled();
  await typed.fill('Ravi');
  await expect(confirm).toBeDisabled();
  await typed.fill('Asha');
  await expect(confirm).toBeEnabled();
  await confirm.click();

  await expect(page.getByText('Asha was deleted from this device.')).toBeVisible();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole('button', { name: 'Delete Asha' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Delete Ravi' })).toBeVisible();
});

test('a learner chooses a level, then a group or both, and for Group IV an elective', async ({ page }) => {
  await page.goto('/learners/');
  const level = page.getByRole('group', { name: 'Level' });
  const group = page.getByRole('group', { name: 'Group' });
  const elective = page.getByLabel('Elective');
  // Foundation is one group, so there is nothing more to choose.
  await expect(level.getByRole('radio', { name: 'Foundation' })).toBeChecked();
  await expect(group).toHaveCount(0);

  await level.getByRole('radio', { name: 'Intermediate' }).check();
  await expect(group.getByRole('radio', { name: 'Group I', exact: true })).toBeChecked();
  await expect(elective).toHaveCount(0);

  await level.getByRole('radio', { name: 'Final' }).check();
  await expect(group.getByRole('radio', { name: 'Group III' })).toBeChecked();
  await group.getByRole('radio', { name: 'Both groups' }).check();
  await elective.selectOption('P20B');
  await page.getByLabel('Nickname').fill('Meera');
  await page.getByRole('button', { name: 'Create learner' }).click();
  await expect(page.getByRole('heading', { level: 1, name: greeting('Meera') })).toBeVisible();

  // Home shows the papers of both groups with the one elective chosen.
  const papers = page.getByRole('region', { name: 'Your papers' }).getByRole('article');
  await expect(papers).toHaveCount(8);
  await expect(papers.last()).toHaveAccessibleName(`Paper 20B · ${courseTitle('P20B')}`);
});
