/** R07 Black-Scholes model and the Greeks: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { distanceTemplates } from './R07.distance';
import { greekTemplates } from './R07.greeks';
import { valueTemplates } from './R07.value';
import { wordTemplates } from './R07.words';

export const templates: Template[] = [...wordTemplates, ...distanceTemplates, ...valueTemplates, ...greekTemplates];
