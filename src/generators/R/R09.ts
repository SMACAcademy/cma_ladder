/** R09 Forward rate agreements and interest rate futures: all templates. */
import type { Template } from '../api';
import { agreementTemplates } from './R09.agree';
import { futuresTemplates } from './R09.futures';
import { wordTemplates } from './R09.words';

export const templates: Template[] = [...wordTemplates, ...agreementTemplates, ...futuresTemplates];
