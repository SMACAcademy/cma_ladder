import { describe } from 'vitest';
import { pack } from '@/content/S/S03.pack';
import { templates } from '@/generators/S/S03';
import { packSuite } from './C01.suite';

describe('S03 topic pack', () => {
  packSuite(pack, templates, 15);
});
