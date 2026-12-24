import { toDecimals } from '@/engine/math/round';
import { describe } from 'vitest';
import { pack } from '@/content/S/S16.pack';
import { templates } from '@/generators/S/S16';
import { CLOUD, INNOVATION, MODEL } from '@/generators/S/S16.ideas';
import { AI, BOTS, CHAIN, TOOL } from '@/generators/S/S16.tools';
import { templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

const num = (s: string) => Number(s.replace(/[^\d.]/g, ''));
const inr = (n: number) => `₹ ${Math.round(n).toLocaleString('en-IN')}`;

describe('S16 innovation and disruptive models: templates', () => {
  templateSuite(templates, {
    atLeast: 19,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      // The ordinary servers all year, and the additional ones in the peak only.
      'S16.hire-by-need-or-own-the-peak': (q) => {
        const [, a, b, m] = /needs (\d+) servers in ordinary months and (\d+) in (one|\d+) months? of/.exec(q.prompt.text)!;
        const [normal, peak, months] = [Number(a), Number(b), m === 'one' ? 1 : Number(m)];
        const [own, fee] = q.prompt.tables![0]!.rows.map((r) => num(r[1]!));
        return inr(peak * own! - normal * 12 * fee! - (peak - normal) * months * fee!);
      },
      // Saving on a single case first, then the month.
      'S16.payback-of-a-software-bot': (q) => {
        const [cost, fee, cases, share, minutes, wage] = q.prompt.tables![0]!.rows.map((r) => num(r[1]!));
        const each = (minutes! / 60) * wage!;
        return `${toDecimals(cost! / (cases! * (share! / 100) * each - fee!), 1)} months`;
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { INNOVATION, CLOUD, AI, CHAIN, BOTS }, scenes: { MODEL, TOOL } });
});
