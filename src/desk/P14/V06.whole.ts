/** V06.d1: one project in two statements, for the firm and for society, with a verdict on both and the yearly sum that would turn the result. */
import type { Rng } from '@/generators/rng';
import { annuityFactor } from '@/engine/finance/investment';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { factorText, grab, signed, tidy } from '../P11/finance.kit';
import { amount, near, patient } from '../P16/K16.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const LAKH = 1_00_000;
const CASTS = [
  { firm: 'Parijat Perfumes Ltd', thing: 'a distillery for rose oil', harm: 'warm waste water in a trout stream', help: 'the villages may use the new power line', who: 'fishing families' },
  { firm: 'Dhatri Fertilisers Ltd', thing: 'a plant for potash', harm: 'dust over orchards', help: 'the villages may use the new water main', who: 'fruit growers' },
  { firm: 'Shila Granites Ltd', thing: 'a quarry with a cutting hall', harm: 'noise and cracks in houses', help: 'the villages may use the new road', who: 'families near the quarry' },
  { firm: 'Trinetra Glass Ltd', thing: 'a glass works', harm: 'smoke over a small town', help: 'the town may use the new rail siding', who: 'families in the town' },
  { firm: 'Anjani Alloys Ltd', thing: 'a smelter', harm: 'fumes over grazing land', help: 'the villages may use the new clinic', who: 'herders' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const [k, s, years] = [rng.pick([13, 14, 15]), rng.pick([8, 9, 10]), rng.pick([8, 10, 12])];
  const [fk, fs] = [annuityFactor(k, years, 3), annuityFactor(s, years, 3)];
  const cif = rng.step(200, 400, 20) * LAKH;
  const dutyPct = rng.pick([10, 15, 20]);
  const duty = (cif * dutyPct) / 100;
  const premium = rng.pick([5, 10]);
  const building = rng.step(100, 200, 10) * LAKH;
  const outlay = cif + duty + building;
  const social = tidy(cif * (1 + premium / 100)) + building;
  const sales = rng.step(280, 460, 10) * LAKH;
  const materials = rng.step(60, 120, 5) * LAKH;
  const skilled = rng.step(20, 50, 5) * LAKH;
  const unskilled = rng.step(30, 80, 5) * LAKH;
  const share = rng.pick([40, 50, 60, 70]);
  const taxes = rng.step(16, 44, 2) * LAKH;
  const harm = rng.step(10, 90, 2) * LAKH;
  const help = rng.step(4, 14, 1) * LAKH;
  const labour = (unskilled * share) / 100;
  const flow = sales - materials - skilled - unskilled - taxes;
  const benefit = sales - materials - skilled - labour - harm + help;
  const [own, all] = [near(flow * fk - outlay), near(benefit * fs - social)];
  // The two results have to point in different directions, each by a clear margin.
  if (flow <= 0 || benefit <= 0 || own * all >= 0 || Math.min(Math.abs(own), Math.abs(all)) < 15 * LAKH || Math.max(Math.abs(own), Math.abs(all)) > 300 * LAKH) return null;
  const good = all > 0;
  const gap = good ? near(-own / fk) : near(-all / fs);
  if (!clean(social, benefit, Math.abs(own), Math.abs(all), gap) || (!good && gap >= harm)) return null;
  const word = (x: number) => (x > 0 ? 'above' : 'below');
  return {
    prompt: {
      text: `${c.firm} wants to build ${c.thing}. The State has to approve the project and asks for a social cost benefit statement. The plant would run for ${years} years. The table shows the figures of the firm.\n\nThe planning office adds:\n- The machines are imported. Their price at the port is ${inr(cif)} (CIF). Customs duty is ${dutyPct}% of this. Foreign exchange is worth ${premium}% more to the country than the market rate says.\n- The shadow wage of unskilled work is ${share}% of the wage paid. Skilled people are short, and their wage shows their worth elsewhere.\n- The plant would cause ${c.harm}. This harms ${c.who} by ${inr(harm)} a year.\n- On the other hand, ${c.help}. This is worth ${inr(help)} a year to them.\n\n(a) Find the net present value for the firm.\n(b) Draw up the outlay and the yearly net benefit for society.\n(c) Find the social net present value.\n(d) What should the State do? Work out **${good ? 'the yearly grant, free of tax, with which the firm would just break even' : 'by how much the yearly harm would have to fall, so that society just breaks even'}**.\n(e) Name two values in the statement that are open to doubt, and say how you would deal with them.`,
      tables: [{
        caption: 'Figures of the firm (₹)',
        head: ['Item', 'Amount'],
        rows: [['Machines, with customs duty (now)', num(cif + duty)], ['Buildings, free of tax (now)', num(building)], ['Sales a year', num(sales)], ['Materials a year, free of tax', num(materials)], ['Skilled wages a year', num(skilled)], ['Unskilled wages a year', num(unskilled)], ['Taxes a year', num(taxes)]],
      }],
    },
    conventions: [`Yearly figures come at the end of each year. Annuity factors for ${years} years: ${factorText(fk)} at the firm’s rate of ${k}%, ${factorText(fs)} at the social rate of ${s}%.`, 'Sales prices show what the goods are worth to buyers. Work to the nearest rupee.'],
    checkpoints: [
      amount('own', 'Size of the net present value for the firm (without sign)', Math.abs(own), 'All sums that the firm pays belong here, with duty and taxes.'),
      amount('social', 'Outlay for society', social, 'Take the duty out and add the premium on foreign exchange to the border price.'),
      amount('benefit', 'Yearly net benefit for society', benefit, 'No taxes, the shadow wage for unskilled work, less harm, plus help.'),
      amount('all', 'Size of the social net present value (without sign)', Math.abs(all), 'Use the social rate of discount.', (o) => Math.abs(near((o.benefit ?? 0) * fs - (o.social ?? 0)))),
      amount('gap', good ? 'Yearly grant with which the firm just breaks even' : 'Fall in the yearly harm with which society just breaks even', gap, good ? 'Turn the shortfall of the firm into an equal sum for each year, at the rate of the firm.' : 'Turn the shortfall of society into an equal sum for each year, at the social rate.', (o) => (good ? near((o.own ?? 0) / fk) : near((o.all ?? 0) / fs))),
    ],
    answer: [
      { text: `**(a) The firm**\nOutlay: ${num(cif + duty)} + ${num(building)} = ${inr(outlay)}.\nYearly inflow: ${num(sales)} − ${num(materials)} − ${num(skilled)} − ${num(unskilled)} − ${num(taxes)} = ${inr(flow)}.\nNet present value: ${num(flow)} × ${factorText(fk)} − ${num(outlay)} = **${signed(own)}**.` },
      {
        text: '**(b) Social cost benefit statement**',
        tables: [{
          caption: 'Both statements (₹)',
          head: ['Item', 'Firm', 'Society', 'Reason'],
          rows: [
            ['Machines', num(cif + duty), num(tidy(cif * (1 + premium / 100))), `Border price × ${tidy(1 + premium / 100)}, no duty`],
            ['Buildings', num(building), num(building), 'Free of tax'],
            ['**Outlay**', `**${num(outlay)}**`, `**${num(social)}**`, 'Now'],
            ['Sales', num(sales), num(sales), 'Worth to buyers'],
            ['Materials', `(${num(materials)})`, `(${num(materials)})`, 'Free of tax'],
            ['Skilled wages', `(${num(skilled)})`, `(${num(skilled)})`, 'Taken from other work'],
            ['Unskilled wages', `(${num(unskilled)})`, `(${num(labour)})`, `Shadow wage, ${share}%`],
            ['Taxes', `(${num(taxes)})`, 'none', 'Transfer'],
            ['Harm', 'none', `(${num(harm)})`, 'External effect'],
            ['Help', 'none', num(help), 'External effect'],
            ['**Yearly net figure**', `**${num(flow)}**`, `**${num(benefit)}**`, 'Years 1 to ' + String(years)],
          ],
        }],
      },
      { text: `**(c) Social net present value**\n${num(benefit)} × ${factorText(fs)} − ${num(social)} = **${signed(all)}**.` },
      {
        text: [
          '**(d) What the State should do**',
          `The result is ${word(own)} nil for the firm and ${word(all)} nil for society.`,
          good
            ? `**Approve the project and support it.** The country gains, but no firm would build at a loss. Missing each year: ${num(-own)} ÷ ${factorText(fk)} = **${inr(gap)}**. For society this grant is a transfer, so the social result stays the same, unless the taxes that pay for it do harm of their own.`
            : `**Do not approve it in this form.** The owners would gain at the cost of others. The yearly harm would have to fall by ${num(-all)} ÷ ${factorText(fs)} = **${inr(gap)}**, from ${inr(harm)} to ${inr(harm - gap)}. If filters or another site can do this at little cost, the plan can come back. Their cost belongs in both statements.`,
        ].join('\n'),
      },
      { text: `**(e) Values open to doubt**\n- **The harm.** It has no market price. Work out how large it may become before the social result turns, and ask those who are touched what they lose.\n- **The shadow wage.** It rests on what people did before. Try a value nearer to the wage that is paid.\n- The premium on foreign exchange and the social rate are judgements as well. The office should use the same values for all its projects.` },
    ],
    guide: [
      step(1, `Net present value for the firm of ${signed(own)}, with duty and taxes in it`),
      step(1, `Outlay for society of ${inr(social)}: no duty, premium on the border price`),
      step(1, 'Taxes left out as a transfer, unskilled work at its shadow wage'),
      step(1, `Harm and help entered, yearly net benefit of ${inr(benefit)}`),
      step(1, `Social net present value of ${signed(all)}, at the social rate`),
      step(1, good ? `Approval with support: yearly grant of ${inr(gap)}` : `No approval in this form: harm must fall by ${inr(gap)} a year`),
      step(1, 'Two doubtful values, each with a way to test it'),
    ],
    watch: [
      'The premium belongs to the price at the port, not to the price with duty.',
      'Wages are a cost in both statements. A low shadow wage makes this cost smaller, and it is no benefit of its own.',
      'Each statement has its own rate of discount.',
      good ? 'Do not enter the grant as a benefit to society.' : 'Do not add taxes as a gain of the State on top. They have been left out already.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [paid, building, sales, materials, skilled, unskilled, taxes] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => Number((r[1] ?? '').replace(/,/g, ''))) as [number, number, number, number, number, number, number];
  const conv = s.conventions.join(' ');
  const [fk, fs] = [Number(/years: (\d\.\d{3})/.exec(conv)?.[1]), Number(/, (\d\.\d{3}) at the social/.exec(conv)?.[1])];
  const [cif, harm, help] = [grab(s, /port is ₹ ([\d,]+)/), grab(s, /by ₹ ([\d,]+) a year/), grab(s, /worth ₹ ([\d,]+) a year/)];
  const [duty, premium, share] = [grab(s, /duty is (\d+)%/), grab(s, /worth (\d+)% more/), grab(s, /unskilled work is (\d+)%/)];
  if (Math.abs(paid - cif * (1 + duty / 100)) > 0.5) return false;
  const own = near((sales - materials - skilled - unskilled - taxes) * fk - paid - building);
  // From the firm to society, change by change.
  const benefit = sales - materials - skilled - unskilled + (unskilled * (100 - share)) / 100 - harm + help;
  const social = paid + building - (cif * duty) / 100 + (cif * premium) / 100;
  const all = near(benefit * fs - social);
  const good = all > 0;
  return own * all < 0 && (s.answer[3]?.text ?? '').includes(good ? '**Approve' : '**Do not approve') && agrees(s, { own: Math.abs(own), social, benefit, all: Math.abs(all), gap: good ? near(-own / fk) : near(-all / fs) });
}

export const wholeUnit = wholeQuestion(unitsFor('V06')(1, 'One project, two statements', 'Net present value for the firm and for society, with advice to the State', { build: patient(build, 1500), verify }));
