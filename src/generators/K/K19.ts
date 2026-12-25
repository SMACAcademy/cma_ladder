/** K19 Decisions with probabilities: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { jointTemplates } from './K19.joint';
import { reviseTemplates } from './K19.revise';
import { riskTemplates } from './K19.risk';
import { wordTemplates } from './K19.words';

export const templates: Template[] = [...wordTemplates, ...jointTemplates, ...reviseTemplates, ...riskTemplates];
