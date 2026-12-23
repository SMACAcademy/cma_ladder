import { describe, expect, it } from 'vitest';
import { pack } from '@/content/E/E28.pack';
import { templates } from '@/generators/E/E28';
import { ANSWERS, CASES, MEANINGS } from '@/generators/E/E28.words';
import { answerText, builderFor, checkFigures, keyText, num, rowsOf, topicSuite } from './E24.suite';

describe('E28 VUCAFU', () => {
  topicSuite(pack, templates, true);
});

describe('E28 answers reworked from the printed question', () => {
  const build = builderFor(templates);
  const NAMES = { V: 'Volatility', U: 'Uncertainty', C: 'Complexity', A: 'Ambiguity', F: 'Fear of the unknown', N: 'Unprecedentedness' } as const;

  it('maximax and minimax choose the row that the rule gives', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const a = build('E28.maximax', seed);
      const best = rowsOf(a).map((r) => ({ name: r[0], max: Math.max(...r.slice(1).map(num)), min: Math.min(...r.slice(1).map(num)) }));
      expect(answerText(a), `seed ${seed}`).toBe([...best].sort((x, y) => y.max - x.max)[0]?.name);
      expect(keyText(a), `seed ${seed}`).toBe([...best].sort((x, y) => y.min - x.min)[0]?.name);

      const b = build('E28.minimax-loss', seed);
      const loss = rowsOf(b).map((r) => ({ name: r[0], loss: num(r[1]) - Math.min(num(r[2]), num(r[3])), gain: num(r[2]) - num(r[1]) }));
      const order = [...loss].sort((x, y) => x.loss - y.loss);
      expect(answerText(b), `seed ${seed}`).toBe(order[0]?.name);
      expect(order[1]?.loss, `seed ${seed}`).toBeGreaterThan(order[0]?.loss ?? Infinity);
      expect(keyText(b), `seed ${seed}`).toBe([...loss].sort((x, y) => y.gain - x.gain)[0]?.name);
    }
  });

  it('buffer stock', () => {
    checkFigures(templates, 'E28.buffer-stock', (q) => {
      const make = Number(/makes (\d+) /.exec(q.prompt.text)?.[1]);
      const orders = rowsOf(q).map((r) => num(r[1]));
      // The smallest whole stock that never runs out, found by trying them one after another.
      const lasts = (start: number) => {
        let left = start;
        return orders.every((o) => (left += make - o) >= 0);
      };
      let need = 0;
      while (!lasts(need)) need += 1;
      return { answer: need, key: Math.max(...orders) - make };
    });
  });

  it('every spotted case is the only one of its kind among the options', () => {
    for (let seed = 1; seed <= 300; seed++) {
      for (const tag of ['volatile-uncertain', 'complex-ambiguous', 'fear-unprecedented']) {
        const q = build(`E28.find-${tag}`, seed);
        const wanted = /\*\*(.+?)\*\*/.exec(q.prompt.text)?.[1];
        const fits = q.options.filter((o) => NAMES[CASES.find((s) => s.text === o.text)?.is ?? 'V'].toLowerCase() === wanted);
        expect(fits.map((o) => o.text), q.prompt.text).toEqual([answerText(q)]);
      }
    }
  });

  it('the banks are balanced', () => {
    for (const k of ['V', 'U', 'C', 'A', 'F', 'N'] as const) {
      expect(CASES.filter((s) => s.is === k), k).toHaveLength(5);
      expect(MEANINGS.filter((s) => s.is === k), k).toHaveLength(2);
      expect(ANSWERS.filter((s) => s.is === k), k).toHaveLength(2);
    }
  });
});
