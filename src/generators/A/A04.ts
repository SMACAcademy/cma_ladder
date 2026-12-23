/**
 * A04 Ledger and trial balance: question templates. The templates live in helper files so each stays
 * readable; only this file is picked up by the catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { mcqTwins } from '../shared/mcqTwin';
import { ledgerTemplates } from './A04.ledger';
import { theoryTemplates } from './A04.theory';
import { trialTemplates } from './A04.trial';

const own: Template[] = [...ledgerTemplates, ...trialTemplates, ...theoryTemplates];

/** The numeric questions are also asked as multiple choice, the form of the exam. */
export const templates: Template[] = [...own, ...mcqTwins(own, [
  'A04.num-suspense-residual',
])];
