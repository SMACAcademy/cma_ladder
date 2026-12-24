import { describe } from 'vitest';
import { pack } from '@/content/S/S11.pack';
import { templates } from '@/generators/S/S11';
import { FLOW, PEOPLE, TEAMS } from '@/generators/S/S11.people';
import { BASE, FIT, JIT, PRODUCTION } from '@/generators/S/S11.work';
import { at, cap, templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

describe('S11 strategies for each function: templates', () => {
  templateSuite(templates, {
    atLeast: 20,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      // Holding cost before less holding cost after, each worked by itself.
      'S11.capital-freed-by-faster-turnover': (q) => {
        const yearly = (turns: string) => (at(q, 'Cost of goods sold in a year') * at(q, 'Cost of holding stock')) / 100 / at(q, turns);
        return yearly('Stock turnover now') - yearly('Stock turnover of the best rival');
      },
      // Those who stayed are the closing number less the new ones.
      'S11.defection-rate': (q) => {
        const start = at(q, 'At the beginning of the year');
        return 100 - ((at(q, 'At the end of the year') - at(q, 'Won during the year')) / start) * 100;
      },
      // The years of 100 customers added up: a hundred this year, then the share that stays, and so on.
      'S11.gain-from-a-longer-stay': (q) => {
        const stays = 1 - cap(q, /to (\d+)%/) / 100;
        let [years, left] = [0, 1];
        for (let i = 0; i < 2000; i++) { years += left; left *= stays; }
        return years * at(q, 'Profit in each year, before the cost of winning') - at(q, 'Cost of winning, paid once');
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { BASE, PRODUCTION, FLOW, PEOPLE }, scenes: { FIT, JIT, TEAMS } });
});
