/** K20 Decision trees and the value of information: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { newsTemplates } from './K20.news';
import { treeTemplates } from './K20.trees';
import { wordTemplates } from './K20.words';

export const templates: Template[] = [...wordTemplates, ...treeTemplates, ...newsTemplates];
