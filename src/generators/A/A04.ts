/**
 * A04 Ledger and trial balance: question templates. The templates live in helper files so each stays
 * readable; only this file is picked up by the catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { examTemplates } from '../shared/mcqForms';
import { examStyleTemplates } from './A04.exam';
import { ledgerTemplates } from './A04.ledger';
import { theoryTemplates } from './A04.theory';
import { trialTemplates } from './A04.trial';

export const own: Template[] = [...ledgerTemplates, ...trialTemplates, ...theoryTemplates, ...examStyleTemplates];

export const templates: Template[] = examTemplates(own, {
  typed: ['A04.tf-posting', 'A04.tf-nominal', 'A04.num-balance-amount', 'A04.num-missing-capital', 'A04.format-post-simple', 'A04.format-tb-balances', 'A04.entry-close-nominal'],
  // The same question is asked in a harder form by A04.mcq-suspense-after-move.
  noTwin: ['A04.num-suspense-residual'],
  entries: { 'A04.entry-close-nominal': 'medium' },
  pairs: { 'A04.tf-posting': 'medium', 'A04.tf-nominal': 'medium', 'A04.tf-tb-purpose': 'medium', 'A04.tf-limits': 'complex', 'A04.tf-suspense': 'complex' },
});
