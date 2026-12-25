/** F03 Risk, return and the capital asset pricing model: question templates. */
import type { Template } from '../api';
import { marketTemplates } from './F03.market';
import { pairTemplates } from './F03.figures';
import { wordTemplates } from './F03.words';

export const templates: Template[] = [...pairTemplates, ...marketTemplates, ...wordTemplates];
