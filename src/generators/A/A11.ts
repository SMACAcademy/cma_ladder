/**
 * A11 Final accounts of non-manufacturing entities: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { mcqTwins } from '../shared/mcqTwin';
import { entryTemplates } from './A11.entries';
import { numericTemplates } from './A11.numeric';
import { statementTemplates } from './A11.statements';
import { theoryTemplates } from './A11.theory';

const own: Template[] = [...numericTemplates, ...entryTemplates, ...statementTemplates, ...theoryTemplates];

/** The numeric questions are also asked as multiple choice, the form of the exam. */
export const templates: Template[] = [...own, ...mcqTwins(own, [
  'A11.expense-charged',
  'A11.income-credited',
  'A11.debtors-in-balance-sheet',
])];
