/** U16 Audit of other assets, liabilities and equity: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { assetTemplates } from './U16.assets';
import { liabilityTemplates } from './U16.liabilities';

export const templates: Template[] = [...assetTemplates, ...liabilityTemplates];
