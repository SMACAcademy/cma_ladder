/**
 * L11 Sale of goods: formation of the contract: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { formationTemplates } from './L11.formation';
import { goodsTemplates } from './L11.goods';
import { perishingTemplates } from './L11.perishing';
import { priceTemplates } from './L11.price';
import { termsTemplates } from './L11.terms';
import { sceneTemplates } from './L11.scenes';

export const templates: Template[] = [...formationTemplates, ...goodsTemplates, ...priceTemplates, ...perishingTemplates, ...termsTemplates, ...sceneTemplates];
