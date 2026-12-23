/**
 * L14 Unpaid seller and auction sale: question templates.
 * The templates live in helper files so each stays readable; only this file is picked up by the
 * catalogue (it matches the generator-file pattern).
 */
import type { Template } from '../api';
import { auctionTemplates } from './L14.auction';
import { sellerTemplates } from './L14.seller';
import { transitTemplates } from './L14.transit';
import { sceneTemplates } from './L14.scenes';

export const templates: Template[] = [...sellerTemplates, ...transitTemplates, ...auctionTemplates, ...sceneTemplates];
