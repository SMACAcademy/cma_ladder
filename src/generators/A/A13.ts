/**
 * A13 Financial statements of not-for-profit organisations: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { entryTemplates } from './A13.entries';
import { examOnlyTemplates } from './A13.exam';
import { numericTemplates } from './A13.numeric';
import { statementTemplates } from './A13.statements';
import { theoryTemplates } from './A13.theory';

export const own: Template[] = [...numericTemplates, ...statementTemplates, ...entryTemplates, ...theoryTemplates, ...examOnlyTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: [
    'A13.subscription-income-four-balances',
    'A13.entry-subscription-adjustment',
    'A13.format-income-and-expenditure',
    'A13.format-balance-sheet',
    'A13.format-subscriptions-account',
    'A13.tf-receipts-and-payments',
    'A13.tf-subscriptions',
    'A13.tf-consumables',
    'A13.tf-special-items',
    'A13.tf-special-funds',
    'A13.tf-capital-fund',
  ],
  noTwin: ['A13.subscription-income-four-balances'],
  entries: {
    'A13.entry-subscription-adjustment': 'easy',
    'A13.entry-special-receipt': 'medium',
    'A13.entry-special-fund': 'medium',
  },
  pairs: { 'A13.tf-receipts-and-payments': 'easy', 'A13.tf-special-items': 'medium', 'A13.tf-capital-fund': 'medium' },
});
