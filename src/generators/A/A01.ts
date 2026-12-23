/**
 * A01 Meaning and scope of accounting; concepts, principles and conventions: question templates.
 * The templates live in helper files grouped by concept; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { basicsTemplates } from './A01.basics';
import { conceptsTemplates } from './A01.concepts';
import { conventionsTemplates } from './A01.conventions';

export const own: Template[] = [...basicsTemplates, ...conceptsTemplates, ...conventionsTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: ['A01.tf-meaning', 'A01.tf-bookkeeping', 'A01.tf-basic-concepts', 'A01.tf-accrual-matching', 'A01.tf-conventions', 'A01.numeric-accrual-revenue', 'A01.numeric-inventory-lower'],
  pairs: {
    'A01.tf-meaning': 'easy',
    'A01.tf-users': 'medium',
    'A01.tf-going-concern-cost': 'medium',
    'A01.tf-basic-concepts': 'complex',
    'A01.tf-accrual-matching': 'complex',
    'A01.tf-conventions': 'complex',
  },
});
