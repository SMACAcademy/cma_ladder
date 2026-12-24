/** A57 Hire purchase, cash price, interest and the accounts of both parties: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A57.figures';
import { tfTemplates, wordTemplates } from './A57.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
