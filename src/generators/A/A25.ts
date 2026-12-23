/** A25 Four frameworks of accounting and forms of organisation: question templates, all multiple choice. */
import type { Template } from '../api';
import { formTemplates } from './A25.forms';
import { frameworkTemplates } from './A25.frameworks';

export const templates: Template[] = [...frameworkTemplates, ...formTemplates];
