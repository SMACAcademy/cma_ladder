/**
 * A10 Bills of exchange and promissory notes: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { appliedTemplates } from './A10.applied';
import { dateTemplates } from './A10.dates';
import { entryTemplates } from './A10.entries';
import { examOnlyTemplates } from './A10.exam';
import { numericTemplates } from './A10.numeric';
import { theoryTemplates } from './A10.theory';

export const own: Template[] = [...dateTemplates, ...numericTemplates, ...entryTemplates, ...theoryTemplates, ...appliedTemplates, ...examOnlyTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: ['A10.discount-on-bill', 'A10.renewal-new-bill', 'A10.tf-days-of-grace', 'A10.tf-dishonour-noting', 'A10.entry-discount-drawer', 'A10.entry-dishonour-retained', 'A10.entry-retirement', 'A10.format-bills-receivable-account'],
  entries: {
    'A10.entry-drawee-acceptance': 'easy',
    'A10.entry-discount-drawer': 'easy',
    'A10.entry-endorse-drawer': 'easy',
    'A10.entry-collection': 'medium',
    'A10.entry-endorsee-receives': 'medium',
    'A10.entry-dishonour-discounted': 'medium',
    'A10.entry-dishonour-drawee': 'medium',
    'A10.entry-renewal-new-bill': 'medium',
    'A10.entry-retirement': 'medium',
    'A10.entry-dishonour-endorsed': 'complex',
  },
  pairs: { 'A10.tf-bill-or-note': 'medium', 'A10.tf-dishonour-noting': 'medium', 'A10.tf-bills-books': 'medium' },
});
