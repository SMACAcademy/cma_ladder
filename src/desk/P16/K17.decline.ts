/** K17.d3: a product in decline. Stop now, run on and stop at the right time, or relaunch? */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { grab } from '../P08/C22.kit';
import { amount, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Bansuri Radios', one: 'pocket radio', sister: 'smart speaker', way: 'a solar cell and new colours', soft: 'the many older buyers who trust the name' },
  { firm: 'Nakshatra Watches', one: 'wind-up watch', sister: 'quartz watch', way: 'a glass back that shows the works', soft: 'the skill of the watchmakers, which cannot be bought back once they have left' },
  { firm: 'Chulbul Toys', one: 'tin train', sister: 'electric train', way: 'a new set of tracks and stations', soft: 'the pride that the town takes in the train' },
  { firm: 'Girnar Lanterns', one: 'oil lantern', sister: 'camping lamp', way: 'a cover for outdoor cafés', soft: 'hill villages that still depend on the lantern' },
  { firm: 'Palash Pens', one: 'ink pen', sister: 'gel pen', way: 'gift boxes and refills', soft: 'schools that order the pen every year' },
  { firm: 'Mridul Quilts', one: 'cotton quilt', sister: 'light quilt', way: 'washable covers in modern prints', soft: 'the weavers who live from the quilt' },
] as const;
const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const YEARS = 4;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const m = rng.pick([100, 200, 400]);
  const price = rng.pick([1, 1.2, 1.5, 2]) * (4_00_000 / m);
  const cm = Math.round(price * rng.pick([0.4, 0.45, 0.5]));
  const old = [rng.int(45, 55), rng.int(32, 40), rng.int(20, 28), rng.int(9, 16)].map((u) => u * m);
  const add = [rng.int(10, 20), rng.int(20, 30), rng.int(24, 32), rng.int(22, 30)].map((u) => u * m);
  const own = Math.round(rng.step(20, 30, 2) * cm * m);
  const general = Math.round((own * rng.pick([0.6, 0.8, 1])) / 10000) * 10000;
  const tools = Math.round((own * rng.pick([0.2, 0.3, 0.4])) / 10000) * 10000;
  const eat = rng.pick([20, 25, 30]);
  const sis = Math.round(cm * rng.pick([0.6, 0.8]));
  const each = old.map((u) => u * cm - own);
  const last = each.findIndex((x) => x < 0);
  if (last < 2) return null;
  const keep = total(each.slice(0, last));
  const extra = total(add);
  const lostSis = ((extra * eat) / 100) * sis;
  const both = old.map((u, i) => (u + at(add, i)) * cm - own);
  const gross = total(both);
  const cost = Math.round(((gross - lostSis - keep) * rng.pick([0.6, 0.75, 1.2, 1.35])) / 1_00_000) * 1_00_000;
  const re = gross - lostSis - cost;
  if (!clean(cm, sis, own, keep, lostSis, re, ...each.map(Math.abs), ...both, (extra * eat) / 100) || own % 1000 !== 0 || both.some((x) => x <= 0) || re <= 0 || cost <= 0 || keep <= tools || Math.abs(re - keep) < 0.08 * keep) return null;
  const go = re > keep;
  const reported = old.map((u) => u * cm - own - general);
  const firstRed = reported.findIndex((x) => x < 0);
  if (firstRed < 0 || firstRed >= last) return null;
  const sg = (x: number) => (x < 0 ? `(${num(-x)})` : num(x));
  return {
    prompt: {
      text: `Sales of the ${c.one} made by ${c.firm} are falling. Each unit brings a contribution of ${inr(cm)}. Fixed cost of ${inr(own)} a year would end with the ${c.one}. It is also charged with ${inr(general)} a year of the firm’s general overhead, which would stay. The tools can be sold for ${inr(tools)}, now or in any later year.\n\nThe firm sees three ways:\n- **Stop now.**\n- **Run on** as it is and stop at the right time.\n- **Relaunch** with ${c.way}, for ${inr(cost)} now. This would add the extra units in the table. ${eat}% of the extra units would be bought by people who would otherwise take the firm’s ${c.sister}, which brings ${inr(sis)} a unit.\n\n(a) After which year should the firm stop if it runs on, and what does running on bring compared with stopping now?\n(b) What does the relaunch bring over the four years, compared with stopping now?\n(c) Advise the firm.`,
      tables: [{ head: ['Year', 'Units if it runs on', 'Extra units after a relaunch'], rows: old.map((u, i) => [`Year ${i + 1}`, num(u), num(at(add, i))]) }],
    },
    conventions: ['Ignore the time value of money and tax. Nothing is made after year 4.', 'After a relaunch the product runs for all four years.'],
    checkpoints: [
      amount('y1', 'What running on brings in year 1', at(each, 0), 'Contribution of the year less the fixed cost that would end.'),
      amount('keep', 'What running on brings in all', keep, 'Add up the years in which the product brings more than it causes.'),
      amount('sis', `Contribution lost on the ${c.sister}`, lostSis, 'Take the share of the extra units, at the contribution of the other product.'),
      amount('gross', 'Contribution less own fixed cost over four years after a relaunch', gross, 'Old and extra units together, before the cost of the relaunch.'),
      amount('re', 'What the relaunch brings in all', re, 'Take off its cost and what the other product loses.', (own2) => (own2.gross ?? 0) - (own2.sis ?? 0) - cost),
      amount('diff', 'Difference between relaunch and running on', Math.abs(re - keep), 'Compare the two totals.', (own2) => Math.abs((own2.re ?? 0) - (own2.keep ?? 0))),
    ],
    answer: [
      {
        text: '**(a) Running on**',
        tables: [{ caption: 'What the product brings (₹)', head: ['Year', 'Contribution', 'Own fixed cost', 'Brings'], rows: old.map((u, i) => [`Year ${i + 1}`, num(u * cm), num(own), sg(at(each, i))]) }],
      },
      { text: `In year ${last + 1} the contribution no longer covers the fixed cost that would end. The firm should stop **after year ${last}**. Up to then the product brings ${each.slice(0, last).map(num).join(' + ')} = **${inr(keep)}** more than stopping now. The general overhead plays no part, since it stays. The tools bring ${inr(tools)} in every case.` },
      {
        text: `**(b) Relaunch**\nExtra units: ${add.map(num).join(' + ')} = ${num(extra)}. Of these, ${eat}% = ${num((extra * eat) / 100)} take the place of the ${c.sister}.`,
        tables: [{
          caption: 'Relaunch over four years (₹)',
          head: ['Line', 'Working', 'Amount'],
          rows: [
            ['Contribution', `${num(total(old) + extra)} × ${num(cm)}`, num((total(old) + extra) * cm)],
            ['Less: Own fixed cost', `4 × ${num(own)}`, num(YEARS * own)],
            ['Contribution less own fixed cost', '', num(gross)],
            [`Less: Lost on the ${c.sister}`, `${num((extra * eat) / 100)} × ${num(sis)}`, num(lostSis)],
            ['Less: Cost of the relaunch', '', num(cost)],
            ['**What the relaunch brings**', '', `**${num(re)}**`],
          ],
        }],
      },
      {
        text: [
          '**(c) Advice**',
          go
            ? `**Relaunch.** It brings ${inr(re)}, which is ${inr(re - keep)} more than running on. But ${inr(cost)} is spent now, and the extra units are hoped for. The firm should test the new version in one region first, and stop the campaign if the first months stay far below the plan. Running on remains as the way back.`
            : `**Run on without a relaunch, and stop after year ${last}.** The relaunch brings ${inr(re)}, which is ${inr(keep - re)} less than running on. Its cost and the sales taken from the ${c.sister} eat up what the extra units bring. The firm should end advertising for the ${c.one}, take its cash and put the money into newer products.`,
          `Stopping now would be the worst way, although the reports show a loss from year ${firstRed + 1} on, once general overhead is charged. The firm should also think of ${c.soft}. This has no figure in the table.`,
        ].join('\n'),
      },
    ],
    guide: [
      step(1, 'Contribution of each year compared with the fixed cost that would end'),
      step(0.5, 'General overhead left out, with the reason'),
      step(1, `Stop after year ${last}; running on brings ${inr(keep)}`),
      step(1, `Contribution lost on the ${c.sister}, ${inr(lostSis)}`),
      step(1, `Relaunch brings ${inr(re)} after its cost`),
      step(1, go ? `Clear advice to relaunch, better by ${inr(re - keep)}` : `Clear advice to run on without a relaunch, better by ${inr(keep - re)}`),
      step(1, go ? 'How to limit the risk, such as a test in one region' : 'What to do meanwhile, such as ending the advertising'),
      step(0.5, 'A point without a figure, taken from the case'),
    ],
    watch: [
      'Compare every way with the same base. Here it is stopping now.',
      'Extra units that only take the place of the firm’s other product are not a full gain.',
      'The tools can be sold in every case for the same sum, so they do not decide anything.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [cm, own, cost, eat, sis] = [/contribution of ₹ ([\d,]+)/, /Fixed cost of ₹ ([\d,]+)/, /for ₹ ([\d,]+) now\. This/, /(\d+)% of the extra/, /brings ₹ ([\d,]+) a unit/].map((x) => grab(s, x)) as [number, number, number, number, number];
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number]);
  // The best stopping point is the highest running total.
  let [sum, best] = [0, 0];
  for (const [u] of rows) {
    sum += u * cm - own;
    best = Math.max(best, sum);
  }
  const more = rows.reduce((a, r) => a + r[1], 0);
  const sister = more * (eat / 100) * sis;
  const gross = sum + more * cm;
  const re = gross - sister - cost;
  return (s.answer[3]?.text ?? '').includes(re > best ? '**Relaunch.**' : '**Run on without a relaunch') && agrees(s, { y1: (rows[0]?.[0] ?? NaN) * cm - own, keep: best, sis: sister, gross, re, diff: Math.abs(re - best) });
}

export const declineUnit = unitsFor('K17')(3, 'A product in decline: three ways', 'When to stop, what a relaunch brings after the sales it takes from another product, and advice', { build: patient(build, 300), verify });
