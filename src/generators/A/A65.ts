/** A65 Issue of shares: applications, calls, forfeiture and reissue: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { figureTemplates } from './A65.figures';
import { tfTemplates, wordTemplates } from './A65.words';

export const templates: Template[] = [...wordTemplates, ...figureTemplates, ...tfTemplates];
