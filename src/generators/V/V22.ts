/** V22 Duration, convexity and convertible bonds. Question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { convertTemplates } from './V22.convert';
import { priceTemplates } from './V22.price';
import { timeTemplates } from './V22.time';
import { wordTemplates } from './V22.words';

export const templates: Template[] = [...wordTemplates, ...timeTemplates, ...priceTemplates, ...convertTemplates];
