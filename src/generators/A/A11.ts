/**
 * A11 Final accounts of non-manufacturing entities: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { entryTemplates } from './A11.entries';
import { examOnlyTemplates } from './A11.exam';
import { numericTemplates } from './A11.numeric';
import { statementTemplates } from './A11.statements';
import { theoryTemplates } from './A11.theory';

export const own: Template[] = [...numericTemplates, ...entryTemplates, ...statementTemplates, ...theoryTemplates, ...examOnlyTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: [
    'A11.expense-charged',
    'A11.income-credited',
    'A11.debtors-in-balance-sheet',
    'A11.entry-goods-withdrawn-or-samples',
    'A11.tf-adjustment-placement',
    'A11.tf-direct-or-indirect',
    'A11.tf-closing-stock',
    'A11.tf-abnormal-loss',
    'A11.entry-closing',
    'A11.format-trading',
    'A11.format-profit-and-loss',
    'A11.format-balance-sheet',
  ],
  noTwin: ['A11.expense-charged', 'A11.income-credited', 'A11.debtors-in-balance-sheet'],
  entries: {
    'A11.entry-outstanding-expense': 'easy',
    'A11.entry-prepaid-expense': 'easy',
    'A11.entry-goods-withdrawn-or-samples': 'easy',
    'A11.entry-closing': 'easy',
    'A11.entry-accrued-or-advance-income': 'medium',
    'A11.entry-interest-on-capital-or-drawings': 'medium',
    'A11.entry-provision-for-doubtful-debts': 'medium',
    'A11.entry-abnormal-loss-claim': 'medium',
  },
  pairs: { 'A11.tf-closing-stock': 'medium', 'A11.tf-goods-withdrawn-and-samples': 'medium', 'A11.tf-abnormal-loss': 'complex' },
});
