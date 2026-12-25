import { describe } from 'vitest';
import { pack } from '@/content/U/U18.pack';
import { templates } from '@/generators/U/U18';
import { theoryPack } from './U01.suite';

describe('U18 topic pack', () => {
  theoryPack(pack, templates);
});
