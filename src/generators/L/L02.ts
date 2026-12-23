/**
 * L02 Nature of contracts: offer and acceptance (Indian Contract Act, 1872): question templates.
 * The templates live in helper files grouped by concept; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { pairMcq } from '../shared/mcqForms';
import { acceptanceTemplates, tfAcceptanceTemplate } from './L02.acceptance';
import { basicsTemplates, tfContractTypesTemplate, tfEssentialsTemplate } from './L02.basics';
import { caseTemplates } from './L02.cases';
import { communicationTemplates } from './L02.communication';
import { offerTemplates } from './L02.offer';

export const templates: Template[] = [
  ...basicsTemplates,
  ...offerTemplates,
  ...communicationTemplates,
  ...acceptanceTemplates,
  ...caseTemplates,
  pairMcq(tfEssentialsTemplate, { difficulty: 'medium' }),
  pairMcq(tfContractTypesTemplate),
  pairMcq(tfAcceptanceTemplate),
];
