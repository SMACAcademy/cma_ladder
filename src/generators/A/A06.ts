/**
 * A06 Rectification of errors: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { adjustTemplates } from './A06.adjust';
import { entryTemplates } from './A06.entries';
import { numericTemplates } from './A06.numeric';
import { theoryTemplates } from './A06.theory';

export const own: Template[] = [...entryTemplates, ...numericTemplates, ...theoryTemplates, ...adjustTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: ['A06.tf-trial-balance', 'A06.tf-suspense', 'A06.difference-from-wrong-amount', 'A06.suspense-remaining', 'A06.corrected-net-profit-with-suspense', 'A06.format-suspense-account', 'A06.entry-one-sided-posting', 'A06.entry-next-year'],
  noTwin: ['A06.difference-from-wrong-amount', 'A06.suspense-opening-balance', 'A06.suspense-remaining', 'A06.corrected-net-profit-with-suspense'],
  entries: {
    'A06.entry-two-sided': 'easy',
    'A06.entry-error-of-principle': 'easy',
    'A06.entry-casting': 'easy',
    'A06.entry-wrong-figure-in-book': 'medium',
    'A06.entry-wrong-book': 'medium',
    'A06.entry-one-sided-posting': 'medium',
    'A06.entry-two-accounts-and-suspense': 'complex',
    'A06.entry-next-year': 'complex',
  },
  pairs: { 'A06.tf-types-of-errors': 'medium', 'A06.tf-one-or-two-sided': 'medium', 'A06.tf-rectification-stage': 'complex', 'A06.tf-effect-on-profit': 'complex' },
});
