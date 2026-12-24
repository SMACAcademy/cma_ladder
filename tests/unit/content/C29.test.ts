import { describe } from 'vitest';
import { pack } from '@/content/C/C29.pack';
import { templates } from '@/generators/C/C29';
import { templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';

describe('C29 management accounting and the management accountant: templates', () => {
  templateSuite(templates, { atLeast: 19, concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'], figures: {} });
  intermediateChecks(templates, pack);
});
