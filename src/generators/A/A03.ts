/**
 * A03 Accounting cycle and journal entries: question templates. The templates live in helper files; only this file is
 * picked up by the catalogue.
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { basicsTemplates } from './A03.basics';
import { cycleTemplates } from './A03.cycle';
import { entryTemplates } from './A03.entries';
import { equationTemplates } from './A03.equation';

export const own: Template[] = [...basicsTemplates, ...equationTemplates, ...cycleTemplates, ...entryTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: ['A03.tf-double-entry', 'A03.numeric-t-account', 'A03.numeric-equation-after', 'A03.entry-goods', 'A03.entry-compound', 'A03.entry-settlement', 'A03.entry-goods-not-sold'],
  entries: {
    'A03.entry-start-and-bank': 'easy',
    'A03.entry-goods': 'easy',
    'A03.entry-expense-income': 'easy',
    'A03.entry-which-account': 'medium',
    'A03.entry-compound': 'medium',
    'A03.entry-settlement': 'medium',
    'A03.entry-trade-discount': 'medium',
    'A03.entry-goods-not-sold': 'medium',
    'A03.entry-bad-debts': 'medium',
  },
  pairs: { 'A03.tf-double-entry': 'medium', 'A03.tf-classification': 'complex' },
});
