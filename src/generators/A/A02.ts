/**
 * A02 Capital and revenue: question templates. The templates live in helper files so each stays readable; only this
 * file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { classifyTemplates } from './A02.classify';
import { deferredTemplates } from './A02.deferred';
import { moreTemplates } from './A02.more';

export const own: Template[] = [...classifyTemplates, ...moreTemplates, ...deferredTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: ['A02.tf-capital-revenue-expenditure', 'A02.tf-capital-revenue-receipts', 'A02.num-capex-charged-to-revenue', 'A02.num-repair-or-improvement', 'A02.num-revenue-receipts'],
  pairs: {
    'A02.tf-capital-revenue-expenditure': 'medium',
    'A02.tf-capital-revenue-receipts': 'complex',
    'A02.tf-deferred-revenue': 'medium',
  },
});
