import { describe } from 'vitest';
import { pack } from '@/content/U/U17.pack';
import { templates } from '@/generators/U/U17';
import { theoryPack } from './U01.suite';

describe('U17 topic pack', () => {
  theoryPack(pack, templates);
});
