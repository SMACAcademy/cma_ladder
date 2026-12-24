/** T01 Operations management: scope, modern features and trends: question templates. Only this file is picked up by the catalogue. */
import type { Template } from '../api';
import { twoMarks } from '../C/C10.shared';
import { coreTf, scopeStatements, serviceFacts, systemFacts, trendStatements } from './T01.facts';
import { sceneTemplates } from './T01.scenes';
import { sortingTemplates } from './T01.sorting';

export const templates: Template[] = [...[...sortingTemplates, systemFacts, serviceFacts, scopeStatements, trendStatements, ...sceneTemplates].map(twoMarks), coreTf];
