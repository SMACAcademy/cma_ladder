/** K18.d3: a plain and a thrifty machine under two paths of the power price. How likely must the dear path be? */
import type { Rng } from '@/generators/rng';
import { f3, factorsAt } from '@/generators/K/K18.shared';
import type { DeskSheet } from '../types';
import { grab, statement } from '../P08/C22.kit';
import { amount, near, patient } from './K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Hima Ice Works', one: 'compressor', make: 'ice', view: 'The state has announced new solar parks, which may keep power cheap.' },
  { firm: 'Suvarna Foundry', one: 'melting furnace', make: 'castings', view: 'The power board has asked for higher rates twice in three years.' },
  { firm: 'Gokul Textiles', one: 'air plant for its spinning hall', make: 'yarn', view: 'A court will soon decide whether mills lose their cheap rate.' },
  { firm: 'Neelam Glass', one: 'annealing oven', make: 'tumblers', view: 'The town council wants to end its subsidy on power.' },
  { firm: 'Jal Mitra', one: 'pump set', make: 'clean water', view: 'Farmers and firms have protested against each rise so far.' },
  { firm: 'Akash Plastics', one: 'moulding machine', make: 'buckets', view: 'Coal has become dearer, and most power in the state comes from coal.' },
] as const;
const at = <T>(xs: readonly T[], i: number): T => xs[i] as T;
const N = 5;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const r = rng.pick([10, 12, 15]);
  const f = factorsAt(r, N);
  const hours = rng.pick([4000, 5000, 6000]);
  const p0 = rng.pick([6, 7, 8]);
  const inc = rng.pick([0.5, 1, 1.5]);
  const even = Array.from({ length: N }, () => p0);
  const dear = Array.from({ length: N }, (_, i) => p0 + inc * i);
  const saveU = rng.pick([10, 12, 15, 20, 25]);
  const useB = saveU * rng.pick([2, 3, 4]);
  const useA = useB + saveU;
  const units = saveU * hours;
  const pv = (prices: readonly number[]) => prices.reduce((a, p, i) => a + near(units * p * at(f, i)), 0);
  const [se, sd] = [pv(even), pv(dear)];
  const q = rng.step(20, 80, 5);
  const extra = Math.round((se + ((sd - se) * q) / 100) / 5000) * 5000;
  const priceA = Math.round((extra * rng.pick([1.5, 2, 2.5])) / 50000) * 50000;
  const turn = ((extra - se) / (sd - se)) * 100;
  const need = Math.round(turn);
  if (!clean(units, se, sd, ...dear.map((p) => units * p), extra - se, sd - extra) || extra - se < 5000 || sd - extra < 5000 || need < 12 || need > 88 || Math.abs(turn - need) > 0.45) return null;
  const guess = rng.pick([30, 50, 60, 70]);
  if (Math.abs(guess - need) < 8) return null;
  const buy = guess > need;
  const exp = near((guess * (sd - extra) - (100 - guess) * (extra - se)) / 100);
  const pw = (x: number) => (Number.isInteger(x) ? String(x) : x.toString());
  return {
    prompt: {
      text: `${c.firm} makes ${c.make} and needs a new ${c.one}. The plain make costs ${inr(priceA)} and uses ${useA} units of power an hour. The thrifty make costs ${inr(priceA + extra)} and uses ${useB} units an hour. In all other ways they are equal. Either will run ${num(hours)} hours a year for ${N} years. Money costs ${r}% a year.\n\nThe price of power may stay as it is or rise year by year. The machine is needed at once, so the firm cannot wait to see which path comes. The table shows both paths. ${c.view} The works manager puts the chance of the dear path at ${guess}%.\n\n(a) What is the power saved by the thrifty make worth today on each path?\n(b) Which make is better on each path, and by how much?\n(c) How likely must the dear path be for both makes to be equally good?\n(d) Advise the firm.`,
      tables: [{ caption: 'Price of a unit of power (₹)', head: ['Year', 'Steady path', 'Dear path', `Factor at ${r}%`], rows: even.map((p, i) => [`Year ${i + 1}`, pw(p), pw(at(dear, i)), f3(at(f, i))]) }],
    },
    conventions: ['Power is paid at the end of each year. Round the value of each year to whole rupees, and the probability to a whole per cent.', 'Ignore tax and the value at the end.'],
    checkpoints: [
      { id: 'units', label: 'Units of power saved in a year', unit: 'units', value: units, tolerance: 0, look: 'Units saved in an hour, times the hours.' },
      amount('se', 'Power saved, money of today, steady path', se, 'Units saved × price × factor for each year, added up.', undefined, 0.0002),
      amount('sd', 'Power saved, money of today, dear path', sd, 'The same units at the prices of the dear path.', undefined, 0.0002),
      amount('lose', 'What the thrifty make loses on the steady path', extra - se, 'Compare the saving with its extra price.', (own) => extra - (own.se ?? 0), 0.002),
      amount('win', 'What the thrifty make gains on the dear path', sd - extra, 'Compare the saving with its extra price.', (own) => (own.sd ?? 0) - extra, 0.002),
    ],
    answer: [
      {
        text: `**(a) Worth of the power saved**\n${saveU} units × ${num(hours)} hours = ${num(units)} units a year.`,
        tables: [{
          caption: 'Power saved in money of today (₹)',
          head: ['Year', 'Steady: saved', 'Dear: saved', 'Factor', 'Steady: today', 'Dear: today'],
          rows: [
            ...even.map((p, i) => [`Year ${i + 1}`, num(units * p), num(units * at(dear, i)), f3(at(f, i)), num(near(units * p * at(f, i))), num(near(units * at(dear, i) * at(f, i)))]),
            ['**Total**', '', '', '', `**${num(se)}**`, `**${num(sd)}**`],
          ],
        }],
      },
      { text: '**(b) Better make on each path**', tables: [statement('Thrifty make against plain make (₹)', ['Steady path', 'Dear path'], [['Power saved', se, sd], ['Less: Extra price', extra, extra], ['**Gain or (loss) of the thrifty make**', se - extra, sd - extra]])] },
      { text: `On the steady path the plain make is better by **${inr(extra - se)}**. On the dear path the thrifty make is better by **${inr(sd - extra)}**.` },
      { text: `**(c) Chance at which both are equal**\nLet p be the chance of the dear path. p × ${num(sd - extra)} = (1 − p) × ${num(extra - se)}, so p = ${num(extra - se)} ÷ (${num(extra - se)} + ${num(sd - extra)}) = about **${need}%**.` },
      {
        text: [
          '**(d) Advice**',
          buy
            ? `**Buy the thrifty make.** The dear path has to be likelier than ${need}%, and the manager puts it at ${guess}%. On average the thrifty make then gains ${inr(exp)}.`
            : `**Buy the plain make.** The dear path would have to be likelier than ${need}%, and the manager puts it at only ${guess}%. On average the thrifty make would lose ${inr(-exp)}.`,
          `The ${guess}% is a judgement, not a count. What the firm knows is this: ${c.view.charAt(0).toLowerCase()}${c.view.slice(1)} It should ask one or two others for their view. The advice changes only if they put the chance ${buy ? 'below' : 'above'} ${need}%.`,
          buy
            ? 'The thrifty make also protects the firm: it needs less power, so a rise that also hits its margin hurts it less.'
            : 'One point speaks for the thrifty make: it is a protection. If power gets dear, all costs of the firm rise at the same time, and just then the saving is largest. A careful owner may pay a little for this.',
          'Less power also means less smoke from the power station. This has no figure in the table.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `${num(units)} units saved a year, valued at the prices of each path`),
      step(1, `Worth today of ${inr(se)} and ${inr(sd)}`),
      step(1, `Loss of ${inr(extra - se)} on the steady path and gain of ${inr(sd - extra)} on the dear path`),
      step(1, `Both equal at a chance of about ${need}%`),
      step(1, `Clear advice for the ${buy ? 'thrifty' : 'plain'} make, from ${guess}% against ${need}%`),
      step(1, 'The chance is a judgement: ask others, and say when the advice would change'),
      step(1, 'A point outside the sum: protection against a rise, or the environment'),
    ],
    watch: [
      'Only the difference between the two makes counts: extra price against power saved.',
      'The probability in (c) needs no guess. It comes from the loss on one path and the gain on the other.',
      'Do not average the two prices of power before you have looked at each path.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [a, ua, b, ub, hours, guess] = [/plain make costs ₹ ([\d,]+)/, /uses (\d+) units of power an hour/, /thrifty make costs ₹ ([\d,]+)/, /uses (\d+) units an hour\. In/, /run ([\d,]+) hours/, /dear path at (\d+)%/].map((x) => grab(s, x)) as [number, number, number, number, number, number];
  const rows = (s.prompt.tables?.[0]?.rows ?? []).map((x) => x.slice(1).map(Number));
  // What the thrifty make costs less on each path, apart from its price, and then with it.
  const gain = [0, 1].map((j) => a - b + rows.reduce((t, x) => t + near((ua - ub) * hours * (x[j] ?? NaN) * (x[2] ?? NaN)), 0)) as [number, number];
  const mean = (guess * gain[1] + (100 - guess) * gain[0]) / 100;
  return gain[0] < 0 && gain[1] > 0 && (s.answer[4]?.text ?? '').includes(mean > 0 ? '**Buy the thrifty' : '**Buy the plain')
    && agrees(s, { units: (ua - ub) * hours, se: gain[0] + b - a, sd: gain[1] + b - a, lose: -gain[0], win: gain[1] });
}

export const powerUnit = unitsFor('K18')(3, 'Plain or thrifty when power may get dearer', 'Worth of the power saved on two price paths, the chance at which the choice turns, and advice', { build: patient(build, 300), verify });
