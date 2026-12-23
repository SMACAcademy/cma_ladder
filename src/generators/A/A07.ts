/**
 * A07 Bank reconciliation statement: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { mcqTwins } from '../shared/mcqTwin';
import { formatTemplates } from './A07.formats';
import { numericTemplates } from './A07.numeric';
import { theoryTemplates } from './A07.theory';

const own: Template[] = [...numericTemplates, ...formatTemplates, ...theoryTemplates];

/** The numeric questions are also asked as multiple choice, the form of the exam. */
export const templates: Template[] = [...own, ...mcqTwins(own, [
  'A07.adjusted-cash-book-balance',
])];
