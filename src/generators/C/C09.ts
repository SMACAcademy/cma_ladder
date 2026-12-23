/**
 * C09 Employee cost: time, wages, incentives and turnover: question templates.
 * The templates live in helper files; only this file is picked up by the catalogue.
 */
import type { Template } from '../api';
import { payTemplates } from './C09.pay';
import { schemeTemplates } from './C09.schemes';
import { wordTemplates } from './C09.words';

export const templates: Template[] = [...wordTemplates, ...payTemplates, ...schemeTemplates];
