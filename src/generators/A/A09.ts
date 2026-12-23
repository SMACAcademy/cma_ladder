/**
 * A09 Depreciation: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { appliedTemplates } from './A09.applied';
import { examOnlyTemplates } from './A09.exam';
import { numericTemplates } from './A09.numeric';
import { theoryTemplates } from './A09.theory';

export const own: Template[] = [...numericTemplates, ...theoryTemplates, ...appliedTemplates, ...examOnlyTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: ['A09.slm-annual', 'A09.slm-rate-from-life', 'A09.residual-from-charge', 'A09.disposal-slm-profit', 'A09.disposal-wdv-prorata', 'A09.amortise-intangible', 'A09.tf-depreciation-cash', 'A09.entry-disposal-loss', 'A09.format-asset-account-one-year'],
  noTwin: ['A09.slm-rate-from-life', 'A09.residual-from-charge', 'A09.disposal-slm-profit', 'A09.disposal-wdv-prorata', 'A09.amortise-intangible'],
  entries: {
    'A09.entry-purchase-with-installation': 'easy',
    'A09.entry-annual-charge-direct': 'easy',
    'A09.entry-transfer-to-pl': 'easy',
    'A09.entry-annual-charge-provision': 'medium',
    'A09.entry-disposal-loss': 'medium',
    'A09.entry-disposal-provision-method': 'complex',
  },
  pairs: { 'A09.tf-land-not-depreciated': 'medium', 'A09.tf-amortisation-vs-depreciation': 'medium', 'A09.tf-provision-account-asset-at-cost': 'medium' },
});
