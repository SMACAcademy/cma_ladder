/** A28 Joint venture: question templates. */
import type { Template } from '../api';
import { numericTemplates } from './A28.numeric';
import { theoryTemplates } from './A28.theory';

export const templates: Template[] = [...theoryTemplates, ...numericTemplates];
