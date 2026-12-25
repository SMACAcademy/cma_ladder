import { toDecimals } from '@/engine/math/round';
import { describe } from 'vitest';
import { LAYER_NOTES } from '@/content/S/S15.drawing';
import { pack } from '@/content/S/S15.pack';
import { templates } from '@/generators/S/S15';
import { CHOICE, JOURNEY, NEXT } from '@/generators/S/S15.journey';
import { DIGITAL, TF_BANK } from '@/generators/S/S15.stages';
import { templateSuite } from './C01.suite';
import { intermediateChecks } from './C22.kit';
import { bankSuite } from './S01.kit';

const num = (s: string) => Number(s.replace(/[^\d.]/g, ''));

describe('S15 digital transformation: templates', () => {
  templateSuite(templates, {
    atLeast: 19,
    concepts: ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7'],
    figures: {
      // Walk down the seven layers and note the letter of each one met.
      'S15.order-of-the-layers': (q) => LAYER_NOTES.flatMap(([name]) => new RegExp(`^([A-D])\\. ${name}$`, 'm').exec(q.prompt.text)?.[1] ?? []).join(', '),
      // The whole cost of the second year, divided by the number.
      'S15.cost-of-one-digital-deed': (q) => {
        const n = num(/number is ([\d,]+)\./.exec(q.prompt.text)![1]!) * num(/grows to (\d+) times/.exec(q.prompt.text)![1]!);
        const [system, each] = q.prompt.tables![0]!.rows.map((r) => num(r[1]!));
        return `₹ ${toDecimals((system! + n * each!) / n, 2)}`;
      },
      // Try numbers in steps of 500 until the digital way is no dearer.
      'S15.from-when-the-digital-way-pays': (q) => {
        const [f, v] = q.prompt.tables![0]!.rows.map((r) => r.slice(1).map(num));
        let n = 0;
        while (f![1]! + n * v![1]! > f![0]! + n * v![0]!) n += 500;
        return n.toLocaleString('en-IN');
      },
    },
  });
  intermediateChecks(templates, pack);
  bankSuite(templates, { facts: { DIGITAL, TF_BANK, JOURNEY }, scenes: { NEXT, CHOICE } });
});
