/**
 * A13 Financial statements of not-for-profit organisations: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { mcqTwins } from '../shared/mcqTwin';
import { entryTemplates } from './A13.entries';
import { numericTemplates } from './A13.numeric';
import { statementTemplates } from './A13.statements';
import { theoryTemplates } from './A13.theory';

const own: Template[] = [...numericTemplates, ...statementTemplates, ...entryTemplates, ...theoryTemplates];

/** The numeric questions are also asked as multiple choice, the form of the exam. */
export const templates: Template[] = [...own, ...mcqTwins(own, [
  'A13.subscription-income-four-balances',
  'A13.subscriptions-received-in-cash',
])];
