/**
 * A09 Depreciation and amortisation: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { mcqTwins } from '../shared/mcqTwin';
import { appliedTemplates } from './A09.applied';
import { numericTemplates } from './A09.numeric';
import { theoryTemplates } from './A09.theory';

const own: Template[] = [...numericTemplates, ...theoryTemplates, ...appliedTemplates];

/** The numeric questions are also asked as multiple choice, the form of the exam. */
export const templates: Template[] = [...own, ...mcqTwins(own, [
  'A09.slm-rate-from-life',
  'A09.residual-from-charge',
  'A09.disposal-slm-profit',
  'A09.disposal-wdv-prorata',
  'A09.amortise-intangible',
])];
