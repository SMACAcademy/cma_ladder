import { describe, expect, it } from 'vitest';
import { checkFigures, deskSheet } from '@/desk/desk';
import { units } from '@/desk/P08/C10';
import type { DeskSheet, DeskUnit } from '@/desk/types';

/** Examiner's probes of the written units: worked again from the printed question, with slips followed through. */
const SEEDS = Array.from({ length: 500 }, (_, i) => i + 9001);
const unit = (k: number): DeskUnit => units.find((u) => u.id === `C10.d${k}`) as DeskUnit;
const nums = (s: string | undefined) => [...(s ?? '').matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replace(/,/g, '')));
const cell = (s: DeskSheet, label: string, col = 1) => (s.prompt.tables ?? []).flatMap((t) => t.rows).find((r) => r[0] === label)?.[col];
const at = (s: DeskSheet, label: string, col = 1) => nums(cell(s, label, col))[0] ?? NaN;
const values = (s: DeskSheet) => Object.fromEntries(s.checkpoints.map((c) => [c.id, c.value]));
type Own = Record<string, number>;

/** Types a learner's figures; every one from the slip on must be `wrong` at the slip and never `wrong` after it. */
function follow(s: DeskSheet, own: Own, slip: string) {
  const { verdicts, firstWrong } = checkFigures(s.checkpoints, own);
  expect(firstWrong?.id, JSON.stringify(own)).toBe(slip);
  for (const [id, v] of Object.entries(verdicts)) if (id !== slip) expect(['right', 'follows'], `${id} ${JSON.stringify(own)}`).toContain(v);
  return Object.values(verdicts).filter((v) => v === 'follows').length;
}

describe('one process', () => {
  for (const k of [1, 2]) {
    const solve = (s: DeskSheet, slip: 'none' | 'normal on output' | 'no scrap' | 'actual output'): Own => {
      const [input = NaN, price = NaN] = nums(cell(s, 'Units introduced'));
      const wages = at(s, 'Direct wages');
      const cost = input * price + at(s, 'Other material') + wages + (wages * at(s, 'Production overheads')) / 100;
      const good = at(s, 'Good output, sent to finished stock');
      const scrap = at(s, 'Scrap value of a lost unit');
      const normal = ((slip === 'normal on output' ? good : input) * at(s, 'Normal loss')) / 100;
      const rate = (cost - (slip === 'no scrap' ? 0 : normal * scrap)) / (slip === 'actual output' ? good : input - normal);
      const count = Math.abs(input - normal - good);
      return { normal, rate, units: count, value: count * rate, output: good * rate, net: count * rate - count * scrap };
    };
    it(`d${k}: solved again, and three slips followed through`, () => {
      let followed = 0;
      for (const seed of SEEDS) {
        const s = deskSheet(unit(k), seed);
        const right = solve(s, 'none');
        for (const c of s.checkpoints) expect(Math.abs((right[c.id] ?? NaN) - c.value), `${seed} ${c.id}`).toBeLessThan(1e-6);
        followed += follow(s, solve(s, 'normal on output'), 'normal');
        for (const slip of ['no scrap', 'actual output'] as const) {
          const own = solve(s, slip);
          // A slip within the tolerance of the rate is not a slip.
          if (Math.abs((own.rate ?? 0) - (right.rate ?? 0)) > 0.05) followed += follow(s, own, 'rate');
        }
      }
      expect(followed).toBeGreaterThan(1000);
    });
  }
});

describe('two processes', () => {
  const solve = (s: DeskSheet, slip: 'none' | 'no scrap in I' | 'loss of II on first input'): Own => {
    const [input = NaN, price = NaN] = nums(/([\d,]+) units were introduced in Process I at ₹ ([\d,]+)/.exec(s.prompt.text)?.slice(1).join(' '));
    const run = (col: number, count: number, brought: number, first: boolean) => {
      const cost = brought + ['Direct material', 'Direct wages', 'Production overheads'].reduce((t, l) => t + at(s, l, col), 0);
      const lost = ((slip === 'loss of II on first input' && !first ? input : count) * at(s, 'Normal loss', col)) / 100;
      const out = at(s, 'Good output', col);
      const rate = (cost - (slip === 'no scrap in I' && first ? 0 : lost * at(s, 'Scrap value of a lost unit', col))) / (count - lost);
      return { out, rate, abnormal: Math.abs(count - lost - out) * rate, value: out * rate };
    };
    const one = run(1, input, input * price, true);
    const two = run(2, one.out, one.value, false);
    return { rate1: one.rate, abnormal1: one.abnormal, transfer: one.value, rate2: two.rate, abnormal2: two.abnormal, finished: two.value };
  };
  it('d3: solved again on both orders of loss and gain, and a slip in Process I followed to the end', () => {
    const kinds = new Set<string>();
    let followed = 0;
    for (const seed of SEEDS) {
      const s = deskSheet(unit(3), seed);
      const right = solve(s, 'none');
      for (const c of s.checkpoints) expect(Math.abs((right[c.id] ?? NaN) - c.value), `${seed} ${c.id}`).toBeLessThan(1e-6);
      kinds.add(s.checkpoints.map((c) => /abnormal (loss|gain)/.exec(c.label)?.[1] ?? '').join(''));
      followed += follow(s, solve(s, 'no scrap in I'), 'rate1');
    }
    expect([...kinds].sort()).toEqual(['gainloss', 'lossgain']);
    expect(followed).toBeGreaterThan(1500);
  });
});

describe('equivalent units', () => {
  it('d4: solved again, and equivalent units of labour without the abnormal loss followed through', () => {
    for (const seed of SEEDS) {
      const s = deskSheet(unit(4), seed);
      const [input = NaN, price = NaN] = nums(cell(s, 'Units introduced'));
      const [w = NaN, stage = NaN] = nums(cell(s, 'Closing work in progress'));
      const done = at(s, 'Units completed and transferred');
      const normal = (input * at(s, 'Normal loss')) / 100;
      const lost = input - done - w - normal;
      const solve = (skip: boolean): Own => {
        const unitsM = done + w + lost;
        const unitsC = done + (w * stage) / 100 + (skip ? 0 : (lost * at(s, 'Abnormal loss')) / 100);
        const rateM = (input * price + at(s, 'Material added') - normal * at(s, 'Scrap value of a lost unit')) / unitsM;
        const rateC = (at(s, 'Direct labour') + at(s, 'Production overheads')) / unitsC;
        return { unitsM, unitsC, rateM, rateC, closing: w * rateM + ((w * stage) / 100) * rateC, completed: done * (rateM + rateC) };
      };
      const right = solve(false);
      for (const c of s.checkpoints) expect(Math.abs((right[c.id] ?? NaN) - c.value), `${seed} ${c.id}`).toBeLessThan(1e-6);
      expect(lost).toBeGreaterThan(0);
      expect((lost * at(s, 'Abnormal loss')) / 100 % 1).toBe(0);
      follow(s, solve(true), 'unitsC');
    }
  });

  for (const k of [5, 6]) {
    it(`d${k}: solved again, and work already done on opening units taken instead is followed through`, () => {
      const fifo = k === 5;
      for (const seed of SEEDS) {
        const s = deskSheet(unit(k), seed);
        const [open = NaN, before = NaN] = nums(cell(s, 'Opening work in progress'));
        const [w = NaN, stage = NaN] = nums(cell(s, 'Closing work in progress'));
        const done = at(s, 'Units completed and transferred');
        const money = (l: string) => at(s, l) + (fifo ? 0 : at(s, l, 2));
        const closingC = (w * stage) / 100;
        const solve = (slip: boolean): Own => {
          // Slip: the closing units counted for the work left to do.
          const counted = slip ? w - closingC : closingC;
          const unitsM = fifo ? done - open + w : done + w;
          const left = (open * (100 - before)) / 100;
          const unitsC = (fifo ? left + done - open : done) + counted;
          const rateM = money('Material') / unitsM;
          const rateC = (money('Direct labour') + money('Production overheads')) / unitsC;
          const completed = fifo ? at(s, 'Value of opening work in progress') + left * rateC + (done - open) * (rateM + rateC) : done * (rateM + rateC);
          return { unitsM, unitsC, rateM, rateC, closing: w * rateM + closingC * rateC, completed };
        };
        const right = solve(false);
        for (const c of s.checkpoints) expect(Math.abs((right[c.id] ?? NaN) - c.value), `${seed} ${c.id}`).toBeLessThan(1e-6);
        if (stage !== 50) follow(s, solve(true), 'unitsC');
      }
    });
  }
});

describe('inter-process profit', () => {
  it('d7: solved again on both orders of the bases, and the wrong base in Process A followed through', () => {
    const bases = new Set<string>();
    for (const seed of SEEDS) {
      const s = deskSheet(unit(7), seed);
      const sumOf = (col: number, labels: string[]) => labels.reduce((t, l) => t + at(s, l, col), 0);
      const words = [cell(s, 'Profit charged', 1) ?? '', cell(s, 'Profit charged', 2) ?? ''];
      bases.add(words.map((x) => x.replace(/^\d+% on /, '')).join(' then '));
      const charge = (cost: number, term: string, flip: boolean) => {
        const p = (nums(term)[0] ?? NaN) / 100;
        return term.endsWith('price') !== flip ? cost / (1 - p) : cost * (1 + p);
      };
      const solve = (flip: boolean): Own => {
        const costA = sumOf(1, ['Direct material', 'Direct wages', 'Production overheads']);
        const priceA = charge(costA, words[0] ?? '', flip);
        const own = sumOf(2, ['Direct material', 'Direct wages']);
        const [stockB, stockF] = [at(s, 'Closing stock', 2), at(s, 'Closing stock', 3)];
        const profitB = (stockB * (priceA - costA)) / (priceA + own);
        const priceB = charge(priceA + own - stockB + at(s, 'Production overheads', 2), words[1] ?? '', false);
        const costB = costA + own - (stockB - profitB) + at(s, 'Production overheads', 2);
        const profitF = (stockF * (priceB - costB)) / priceB;
        return { priceA, profitB, priceB, profitF, realised: at(s, 'Sales', 3) - (costB - (stockF - profitF)) };
      };
      const right = solve(false);
      for (const c of s.checkpoints) expect(Math.abs((right[c.id] ?? NaN) - c.value), `${seed} ${c.id}`).toBeLessThan(1e-6);
      expect(right.realised).toBeGreaterThan(0);
      follow(s, solve(true), 'priceA');
    }
    expect(bases.size).toBe(2);
  });
});

describe('all units as a marker reads them', () => {
  it('rupee figures of the guide appear in the answer, and every account asked for is given with a heading', () => {
    for (const u of units.filter((x) => x.topicId === 'C10' && x.id !== 'C10.d8')) {
      for (const seed of SEEDS.slice(0, 150)) {
        const s = deskSheet(u, seed);
        const answer = s.answer.flatMap((p) => [p.text, ...(p.tables ?? []).flatMap((t) => [t.caption ?? '', ...t.rows.flat()])]).join('\n');
        for (const g of s.guide) for (const m of g.text.matchAll(/₹ ([\d,]+\d|\d)/g)) expect(answer, `${u.id} ${seed} ${g.text}`).toContain(m[1]);
        const captions = s.answer.flatMap((p) => (p.tables ?? []).map((t) => t.caption ?? ''));
        for (const m of s.prompt.text.matchAll(/the (Process(?: [AB])? Account|Normal Loss Account|Abnormal (?:Loss|Gain) Account|Finished Stock Account)/g)) expect(captions).toContain(m[1]);
        // The value of a checkpoint is not printed in its own label or hint.
        for (const c of s.checkpoints) expect(`${c.look} `.includes(`₹ ${c.value.toLocaleString('en-IN')} `), `${u.id} ${c.look}`).toBe(false);
      }
    }
  });
  it('d8 names four treatments for four marks and gives a reason with each', () => {
    for (const seed of SEEDS.slice(0, 100)) {
      const s = deskSheet(unit(8), seed);
      expect(values(s)).toEqual({});
      const b = s.guide.slice(3).map((g) => g.text);
      expect(b).toHaveLength(4);
      for (const g of b) expect(g).toMatch(/because|so that/);
      expect(s.prompt.text).toMatch(/normal loss, the scrap value of normal loss, abnormal loss, and abnormal gain/);
    }
  });
});
