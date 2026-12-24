/** C49.d3: theory. Four managers and the kind of centre each heads, then the cost of a rush order or the conditions for the system. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inr, step, unitsFor } from './kit';

interface Head { who: string; does: string; why: string }
interface Firm { firm: string; heads: Record<Kind, Head>; seller: string; shop: string; rush: string; chief: string }

const KINDS = {
  cost: { label: 'Cost centre', judge: 'Controllable cost against a budget flexed to actual output' },
  revenue: { label: 'Revenue centre', judge: 'Revenue and selling expenses against budget' },
  profit: { label: 'Profit centre', judge: 'Revenue less controllable cost, against budget' },
  invest: { label: 'Investment centre', judge: 'Profit set against the capital employed' },
} as const;
type Kind = keyof typeof KINDS;

const FIRMS: Firm[] = [
  {
    firm: 'Malabar Hotels', chief: 'the head of the laundry', seller: 'bookings office', shop: 'laundry',
    rush: 'The bookings office promised a wedding party its linen two days earlier than agreed with the laundry',
    heads: {
      cost: { who: 'Head of the laundry', does: 'decides on staff, soap and repairs', why: 'only cost is under control; the laundry has no sales of its own' },
      revenue: { who: 'Head of the bookings office', does: 'sets discounts on rooms and has a small budget for advertising', why: 'the aim is income from rooms; the cost of running them is decided by others' },
      profit: { who: 'Manager of the restaurant', does: 'sets the menu, the prices and the staff, in rooms that the group provides', why: 'prices and costs are both under control, but the investment is not' },
      invest: { who: 'Head of the hill hotels', does: 'runs them and decides which to open, rebuild or sell', why: 'the capital is decided on too, and not only the profit' },
    },
  },
  {
    firm: 'Vindhya Foods', chief: 'the head of the packing hall', seller: 'sales region', shop: 'packing hall',
    rush: 'The sales region promised a chain of shops its order a week earlier than planned with the packing hall',
    heads: {
      cost: { who: 'Head of the packing hall', does: 'decides on crews, wrappers and cleaning', why: 'the hall packs what the plan asks for and sells nothing' },
      revenue: { who: 'Head of the sales region', does: 'gets the goods at a price fixed by the factory and decides on discounts and travel', why: 'sales and selling expenses are under control, but the cost of the goods is not' },
      profit: { who: 'Manager of the factory shop', does: 'buys, sets prices and hires staff, in a building chosen by the board', why: 'both sides of profit are under control, but not the capital in the building' },
      invest: { who: 'Head of the dairy company', does: 'decides on prices, stocks, credit to buyers and new plant', why: 'stocks, debtors and plant are capital, and this manager decides on them' },
    },
  },
  {
    firm: 'Konkan Press', chief: 'the head of the binding shop', seller: 'advertising office', shop: 'binding shop',
    rush: 'The advertising office promised a customer a printed supplement ten days earlier than agreed with the binding shop',
    heads: {
      cost: { who: 'Head of the binding shop', does: 'decides on overtime, glue and repairs', why: 'the shop binds what others have sold, so only cost is under control' },
      revenue: { who: 'Head of the advertising office', does: 'sells space in the magazines and decides on samples and travel', why: 'the task is to bring in revenue; writing and printing are decided on by others' },
      profit: { who: 'Editor of a weekly magazine', does: 'decides on its price, its writers and its printing contract, but not on its offices', why: 'revenue and cost both depend on this manager, but the capital does not' },
      invest: { who: 'Head of the books division', does: 'decides on titles, prices, stocks and printing machines', why: 'stocks and machines are investments, and profit has to be judged against them' },
    },
  },
  {
    firm: 'Deccan Engineers', chief: 'the head of the paint shop', seller: 'sales office', shop: 'paint shop',
    rush: 'The sales office promised a buyer twelve pumps two weeks earlier than planned with the paint shop',
    heads: {
      cost: { who: 'Head of the paint shop', does: 'decides on hours, stores and repairs', why: 'the shop works for the other shops and earns no revenue' },
      revenue: { who: 'Head of the sales office', does: 'negotiates prices with buyers and decides on fairs and samples', why: 'the office answers for sales; the cost of making the goods is decided in the works' },
      profit: { who: 'Manager of the service branch', does: 'sets the charges for repairs, hires fitters and buys spares, with tools bought by head office', why: 'charges and costs are under control, but not the money put into tools' },
      invest: { who: 'Head of the tractor division', does: 'controls sales, costs, stocks and the buying and selling of machines', why: 'the power to buy and sell machines goes beyond that of a profit centre' },
    },
  },
];

const PARTS = {
  rush: (x: Firm, cost: number) => ({
    ask: `(b) ${x.rush}. Overtime cost ${inr(cost)} more than the work would have cost by the plan. Discuss in three points where this cost should go under responsibility accounting, and why. (3 marks)`,
    title: '**(b) The cost of the hurry**',
    points: [
      `**To the ${x.seller}.** Its promise caused the ${inr(cost)}, and it alone could have avoided the cost. For the ${x.seller} the cost was controllable.`,
      `**Not to the ${x.shop}.** It did what was asked and could not prevent the overtime. If the cost stayed there, its report would show an adverse variance that ${x.chief} cannot explain by the work done.`,
      `**Effect on later orders.** The ${x.seller} will plan earlier, or ask the customer to pay for speed. If the cost stayed in the ${x.shop}, the ${x.seller} would have no reason to change, and the ${x.shop} might refuse the next urgent order.`,
    ],
    guide: [`The ${x.seller} bears the cost, because its decision caused it`, `The ${x.shop} is not charged, as it could not control the cost`, 'What the charge does to later promises and orders'],
  }),
  terms: (x: Firm) => ({
    ask: `(b) The directors want to judge these managers by responsibility accounting. State three conditions that must be met, and say why each is needed. (3 marks)`,
    title: '**(b) Conditions**',
    points: [
      `**Authority to match responsibility.** ${x.chief.charAt(0).toUpperCase()}${x.chief.slice(1)}, for example, should answer only for costs that this manager can influence. Nobody can put right what others decide.`,
      '**Budgets agreed with the managers.** Those who must meet the targets should help to set them. They then accept the targets as fair and try harder to reach them.',
      '**Reports that are prompt and compare like with like.** Each manager needs plan and result for the same output, soon enough to act. Uncontrollable costs are kept apart.',
    ],
    guide: ['Authority must match responsibility, with a reason', 'Managers take part in setting budgets, with a reason', 'Prompt reports that compare plan and result, with a reason'],
  }),
};

const low = (t: string) => t.charAt(0).toLowerCase() + t.slice(1);
const up = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

function buildCentres(rng: Rng): DeskSheet {
  const x = rng.pick(FIRMS);
  const kinds = rng.shuffle(['cost', 'revenue', 'profit', 'invest'] as const);
  const b = rng.bool() ? PARTS.rush(x, 1000 * rng.int(25, 90)) : PARTS.terms(x);
  return {
    prompt: {
      text: `${x.firm} has these four managers, among others.\n\n(a) State which kind of responsibility centre each of them heads. Give a reason, and name a fair measure of performance. (4 marks)\n${b.ask}`,
      tables: [{ head: ['Manager', 'What the manager does'], rows: kinds.map((k) => [x.heads[k].who, up(x.heads[k].does)]) }],
    },
    conventions: ['No figures have to be worked out.'],
    checkpoints: [],
    answer: [
      {
        text: '**(a) Four kinds of centre**',
        tables: [{ caption: 'Managers and their centres', head: ['Manager', 'Kind of centre', 'Reason', 'Judged by'], rows: kinds.map((k) => [x.heads[k].who, KINDS[k].label, up(x.heads[k].why), KINDS[k].judge]) }],
      },
      { text: [b.title, ...b.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [
      ...kinds.map((k) => step(1, `Part (a): ${low(x.heads[k].who)} heads ${k === 'invest' ? 'an' : 'a'} ${low(KINDS[k].label)}, with a reason and a fair measure`)),
      ...b.guide.map((g) => step(1, `Part (b): ${low(g)}`)),
    ],
    watch: [
      'List what each manager can decide: costs, sales, or the capital too. The title of the post does not settle it.',
      'A manager who may buy and sell machines or open branches heads an **investment** centre, even if only the profit is reported.',
      'Other sound points in part (b) earn the marks too, if each comes with a reason.',
    ],
  };
}

function verifyCentres(s: DeskSheet): boolean {
  const x = FIRMS.find((f) => s.prompt.text.startsWith(f.firm));
  const asked = s.prompt.tables?.[0]?.rows ?? [];
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const points = (s.answer[1]?.text ?? '').split('\n').filter((l) => /^\d\. /.test(l));
  return (
    x !== undefined && s.checkpoints.length === 0 && asked.length === 4 && rows.length === 4 && points.length === 3 && s.guide.length === 7 &&
    (Object.keys(KINDS) as Kind[]).every((k) => rows.some((r, i) => r[0] === x.heads[k].who && r[1] === KINDS[k].label && r[3] === KINDS[k].judge && asked[i]?.[0] === r[0]))
  );
}

export const centresUnit = unitsFor('C49')(3, 'Theory: four managers, four kinds of centre', 'Kind of centre and fair measure for each manager, then three points on the system', { build: buildCentres, verify: verifyCentres });
