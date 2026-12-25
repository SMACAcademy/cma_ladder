/** V07 Certainty equivalents and risk-adjusted rates: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { rateTemplates } from './V07.rates';
import { sureTemplates } from './V07.sure';
import { wordTemplates } from './V07.words';

export const templates: Template[] = [...wordTemplates, ...sureTemplates, ...rateTemplates];
