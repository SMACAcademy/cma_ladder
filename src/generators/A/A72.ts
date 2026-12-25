/** A72 Underwriting of shares and debentures: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A72.figures';
import { tfTemplates, wordTemplates } from './A72.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
