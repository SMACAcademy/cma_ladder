/**
 * A07 Bank reconciliation statement: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { examOnlyTemplates } from './A07.exam';
import { formatTemplates } from './A07.formats';
import { numericTemplates } from './A07.numeric';
import { theoryTemplates } from './A07.theory';

export const own: Template[] = [...numericTemplates, ...formatTemplates, ...theoryTemplates, ...examOnlyTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: ['A07.adjusted-cash-book-balance', 'A07.format-brs-starter', 'A07.format-adjusted-cash-book', 'A07.format-brs-overdraft-pass-book', 'A07.format-brs-after-adjustment', 'A07.tf-mirror-entries', 'A07.tf-balance-meaning'],
  noTwin: ['A07.adjusted-cash-book-balance'],
  entries: { 'A07.entry-pass-book-item': 'medium' },
  pairs: { 'A07.tf-mirror-entries': 'medium', 'A07.tf-timing-or-error': 'medium', 'A07.tf-adjusted-cash-book': 'medium' },
});
