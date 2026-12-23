/**
 * L09 Bailment and pledge: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { bailmentTemplates } from './L09.bailment';
import { pledgeTemplates } from './L09.pledge';
import { sceneTemplates } from './L09.scenes';

export const templates: Template[] = [...bailmentTemplates, ...pledgeTemplates, ...sceneTemplates];
