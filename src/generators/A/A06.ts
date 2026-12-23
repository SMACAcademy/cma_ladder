/**
 * A06 Rectification of errors: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { mcqTwins } from '../shared/mcqTwin';
import { entryTemplates } from './A06.entries';
import { numericTemplates } from './A06.numeric';
import { setTemplates } from './A06.sets';
import { theoryTemplates } from './A06.theory';

const own: Template[] = [...entryTemplates, ...numericTemplates, ...setTemplates, ...theoryTemplates];

/** The numeric questions are also asked as multiple choice, the form of the exam. */
export const templates: Template[] = [...own, ...mcqTwins(own, [
  'A06.difference-from-wrong-amount',
  'A06.suspense-opening-balance',
  'A06.suspense-remaining',
  'A06.corrected-net-profit-with-suspense',
])];
