/** A47.d1: a statement of surplus capital and a statement of distribution over three months. */
import { capitalLayers, paidByLayers } from '@/engine/accounting/dissolution';
import { ratioText, shareOut } from '@/engine/accounting/partnership';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import {
  RATIOS3, after, agrees, asked, at, balanceSheet, clean, grab, grid, inr, listed, money, only, part, people, pickFirm, plus, r2, ratioIn, sheetFigure, step, sum, unitsFor, whole,
} from './A46.kit';

const HELD = 'set aside for the expenses';

function build(rng: Rng): DeskSheet | null {
  const ratio = [...rng.pick(RATIOS3)] as number[];
  const so = sum(ratio);
  const names = people(rng, 3) as [string, string, string];
  const low = rng.step(12_000, 24_000, 2000);
  const mid = low + rng.step(4000, 10_000, 1000);
  const high = mid + rng.step(4000, 10_000, 1000);
  const units = rng.shuffle([low, mid, high]);
  const reserve = so * rng.step(1000, 3000, 500);
  const res = shareOut(reserve, ratio);
  const full = units.map((u, i) => u * at(ratio, i));
  const capital = plus(full, res, -1);
  const [t, m, b] = [units.indexOf(high), units.indexOf(mid), units.indexOf(low)];
  const layers = capitalLayers(full, ratio);
  const [one, two] = [sum(layers[0] ?? []), sum(layers[1] ?? [])];
  const k1 = Math.round((one * rng.pick([0.4, 0.5, 0.6, 0.7])) / 1000) * 1000;
  const pair = at(ratio, t) + at(ratio, m);
  // May finishes the first step and pays a part of the second one.
  const more = pair * Math.round((two * rng.pick([0.3, 0.4, 0.5, 0.6])) / pair / 500) * 500;
  const k2 = one - k1 + more;
  const rest = so * rng.step(3000, low - 5000, 500);
  const k3 = two - more + rest;
  const [creditors, loan, bank] = [rng.step(40_000, 80_000, 5000), rng.step(10_000, 30_000, 2000), rng.step(5000, 15_000, 1000)];
  const held = rng.step(5000, 10_000, 1000);
  const spent = held - rng.step(1000, 3000, 500);
  const got = [creditors + loan + held + k1 - bank, k2, k3 - (held - spent)];
  const machinery = sum(full) + creditors + loan - bank;
  const loss = sum(full) - k1 - k2 - k3;
  if (more <= 0 || more >= two || k1 <= 0 || !clean(...res, ...got) || Math.min(...got, ...capital) < 5000) return null;
  const upTo = (x: number) => paidByLayers(full, ratio, x);
  const pays = [upTo(k1), plus(upTo(k1 + k2), upTo(k1), -1), plus(upTo(k1 + k2 + k3), upTo(k1 + k2), -1)];
  const lost = shareOut(loss, ratio);
  if (!whole(...pays.flat(), ...lost)) return null;
  const base = ratio.map((x) => x * low);
  const extra = plus(full, base, -1);
  const name = (i: number) => names[i] as string;

  return {
    prompt: {
      text: `${listed(names)} are partners in ${pickFirm(rng)} and share profits ${ratioText(ratio)}. The firm is dissolved on 31 March 2026. Its balance sheet is given below. The assets other than bank bring ${inr(at(got, 0))} in April, ${inr(at(got, 1))} in May and ${inr(at(got, 2))} in June, when the last of them is sold. In April ${inr(held)} is ${HELD} of realisation. In June these expenses turn out to be ${inr(spent)}, and they are paid. The money is paid out at the end of each month.\n\nPrepare (a) a statement of surplus capitals and (b) a statement of the distribution of cash.`,
      tables: [asked(balanceSheet('Balance sheet on 31 March 2026', [['Creditors', creditors], [`Loan from ${name(b)}`, loan], ['General reserve', reserve], ...names.map((n, i): [string, number] => [`Capital: ${n}`, at(capital, i)])], [['Bank', bank], ['Other assets', machinery]]))],
    },
    conventions: ['Distribute by the surplus capital method (highest relative capital). All partners are solvent.'],
    checkpoints: [
      money('surplus', `Surplus capital of ${name(t)} over the base`, at(extra, t), 'Add the share of the reserve first. The base is the lowest capital for one unit of profit share.'),
      money('alone', `Amount that ${name(t)} receives before the others`, one, 'Compare the surpluses of the two partners once more, in their own ratio.', (o) => (o.surplus ?? 0) - (at(extra, m) * at(ratio, t)) / at(ratio, m)),
      money('april', 'Cash for the capitals in April', k1, 'Think of the opening bank balance, and of all that ranks before capital.'),
      money('may', `Paid to ${name(t)} in May`, at(pays[1] ?? [], t), 'Finish the first step, and then share the rest of May between two partners.', (o) => {
        const open = (o.alone ?? 0) - (o.april ?? 0);
        return open + ((k2 - open) * at(ratio, t)) / pair;
      }),
      money('loss', 'Total loss, shown by the unpaid capitals', loss, 'Capitals with the reserve, less all that was paid on them.', (o) => sum(full) - (o.april ?? 0) - k2 - k3),
      money('last', `Paid to ${name(b)} on the capital in all`, at(full, b) - at(lost, b), 'The capital less the share of the loss.', (o) => at(full, b) - part(o.loss ?? 0, ratio, b)),
    ],
    answer: [
      {
        text: '**(a)**',
        tables: [grid('Statement of surplus capitals (₹)', names, [
          ['Capital', ...capital], ['Share of the reserve', ...res], ['(i) Capital to be compared', ...full], ['Profit-sharing ratio', ...ratio.map(String)], ['Capital for one unit', ...units],
          [`(ii) Proportionate capital, base ${name(b)}`, ...base], ['(iii) Surplus: (i) − (ii)', ...extra],
          ['(iv) Proportionate surplus of the two', ...plus(extra, only(t, one), -1)], ['(v) Paid first: (iii) − (iv)', ...only(t, one)],
        ])],
      },
      {
        text: '**(b)**',
        tables: [grid('Statement of distribution (₹)', ['Cash', 'Creditors', 'Loan', ...names], [
          ['Balances due', '', creditors, loan, ...full],
          [`April: ${inr(bank)} + ${inr(at(got, 0))} − ${inr(held)}`, creditors + loan + k1, -creditors, -loan, ...at2(pays, 0).map((x) => -x)],
          ['Still due', '', 0, 0, ...plus(full, upTo(k1), -1)],
          [`May: ${inr(k2)}`, k2, 0, 0, ...at2(pays, 1).map((x) => -x)],
          ['Still due', '', 0, 0, ...plus(full, upTo(k1 + k2), -1)],
          [`June: ${inr(at(got, 2))} + ${inr(held)} − ${inr(spent)}`, k3, 0, 0, ...at2(pays, 2).map((x) => -x)],
          ['Unpaid: loss', loss, 0, 0, ...lost],
        ])],
      },
      {
        text: [
          '**Working notes**',
          `1. Cash for the capitals in April: ${inr(creditors + loan + k1)} − ${inr(creditors)} − ${inr(loan)} = ${inr(k1)}. It is less than ${inr(one)}, so ${name(t)} receives all of it.`,
          `2. May: ${name(t)} receives the open ${inr(one - k1)}. The other ${inr(more)} is shared by ${name(t)} and ${name(m)} ${at(ratio, t)}:${at(ratio, m)}.`,
          `3. June: ${inr(two - more)} completes the second step in the same ratio. The last ${inr(rest)} is shared ${ratioText(ratio)}.`,
          `4. Paid on the capital of ${name(b)} in all: ${inr(at(full, b))} − ${inr(at(lost, b))} = ${inr(at(full, b) - at(lost, b))}.`,
          `5. Check: the loss of ${inr(loss)} stands ${ratioText(ratio)} in the last line.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Reserve added before the capitals are compared'),
      step(1, `${name(b)} taken as the base, with ${inr(low)} for one unit`),
      step(1, `Surpluses compared again, which gives ${inr(one)} to be paid first`),
      step(1, `April: ${inr(held)} set aside, creditors and the loan paid before capital`),
      step(1, `May: ${inr(one - k1)} and the rest shared by two partners`),
      step(1, 'June: unused money for expenses added, second step completed first'),
      step(1, `Loss of ${inr(loss)} proved in the ratio ${ratioText(ratio)}`),
    ],
    watch: [
      `The loan from ${name(b)} is repaid before any capital, although this partner is the last to receive capital.`,
      'The money set aside for expenses is not a payment. What is left of it is shared in June.',
      'If the last line does not stand in the profit-sharing ratio, one of the steps was closed too early or too late.',
    ],
  };
}
const at2 = (xs: readonly (readonly number[])[], i: number): readonly number[] => xs[i] ?? [];

function verify(s: DeskSheet): boolean {
  const f = (l: string) => sheetFigure(s, l);
  const names = /^(\w+), (\w+) and (\w+)/.exec(s.prompt.text)?.slice(1) ?? [];
  const o = ratioIn(s);
  const full = names.map((n, i) => f(`Capital: ${n}`) + part(f('General reserve'), o, i));
  const u = full.map((x, i) => x / at(o, i));
  const [hi, mi, lo] = [...u].sort((a, b) => b - a) as [number, number, number];
  const [t, m, b] = [u.indexOf(hi), u.indexOf(mi), u.indexOf(lo)];
  const got = [after(s, 'than bank bring'), grab(s, /in April, ₹ ([\d,]+)/), grab(s, /in May and ₹ ([\d,]+)/)];
  const held = grab(s, /In April ₹ ([\d,]+)/);
  const april = f('Bank') + at(got, 0) - held - f('Creditors') - f(`Loan from ${names[b]}`);
  const june = at(got, 2) + held - after(s, 'turn out to be');
  // Level after May: the two partners with a surplus stand equally high for one unit.
  const level = (at(full, t) + at(full, m) - april - at(got, 1)) / (at(o, t) + at(o, m));
  const loss = sum(full) - april - at(got, 1) - june;
  return april <= (hi - mi) * at(o, t) && level > lo && level < mi && agrees(s, r2({
    surplus: (hi - lo) * at(o, t), alone: (hi - mi) * at(o, t), april, may: at(full, t) - april - level * at(o, t), loss, last: at(full, b) - part(loss, o, b),
  }));
}

export const surplusUnit = unitsFor('A47')(1, 'Three months of cash, by surplus capitals', 'A statement of surplus capitals and a statement of distribution', { build, verify });
