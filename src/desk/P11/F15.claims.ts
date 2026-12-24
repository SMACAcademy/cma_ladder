/** F15.d2: theory. Two ways to turn trade debts into cash compared, and one choice between a lease and a purchase on credit. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const unitOf = unitsFor('F15');

interface Firm {
  name: string;
  goods: string;
  /** Equipment that the firm needs, which ages fast. */
  kit: string;
}
const FIRMS: Firm[] = [
  { name: 'Sabarmati Textiles', goods: 'bed linen', kit: 'design computers' },
  { name: 'Malabar Spices', goods: 'ground spices', kit: 'a sorting machine with cameras' },
  { name: 'Aravali Tiles', goods: 'floor tiles', kit: 'digital printers for tiles' },
  { name: 'Konkan Marine', goods: 'boat engines', kit: 'electronic testing sets' },
  { name: 'Doaba Tools', goods: 'hand tools', kit: 'a set of small robots' },
  { name: 'Coromandel Leather', goods: 'leather shoes', kit: 'laser cutters' },
  { name: 'Bundelkhand Pumps', goods: 'water pumps', kit: 'measuring instruments' },
  { name: 'Shivalik Pharma', goods: 'ointments', kit: 'laboratory scanners' },
];

const discounting = (f: Firm) => ({
  ask: 'factoring and bill discounting',
  sales: `${f.name} sells ${f.goods} to about sixty shops in India on 45 days’ credit`,
  points: [
    `**What is covered.** Discounting deals with one accepted bill at a time. Factoring covers all trade debts of ${f.name} as they arise.`,
    '**Services.** A bank that discounts a bill gives money only. A factor can also keep the sales ledger, check customers and collect.',
    '**Bad debts.** The bank normally comes back to the seller if the customer fails. A factor does so only if the contract is with recourse; without recourse the loss is the factor’s.',
  ],
  choice: `Factoring suits ${f.name}: there are many small debts, and collecting from sixty shops takes much work. The commission must be weighed against the staff cost and bad debts saved.`,
  guide: ['Covered: one accepted bill against all trade debts', 'Services: money only against ledger, credit checks and collection', 'Bad debts: with the seller in discounting; in factoring it depends on recourse'],
});
const forfaiting = (f: Firm) => ({
  ask: 'factoring and forfaiting',
  sales: `${f.name} sells ${f.goods} at home on 45 days’ credit, and has just won one large export order, payable over four years under notes that a foreign bank will guarantee`,
  points: [
    '**What is covered.** Factoring takes on all short trade debts as they arise, at home or abroad. Forfaiting deals with a single export claim over some years.',
    '**Amount at once.** A factor pays a large part of each invoice and keeps back the rest until the customer pays. A forfaiter pays for the whole claim at once, less a discount for the time.',
    '**Bad debts.** Factoring may be with or without recourse. Forfaiting is always without recourse, so the exporter is free of the risk of the buyer and of the country.',
  ],
  choice: `${f.name} can use both: forfaiting for the export notes, which run for four years and carry the guarantee of a bank, and factoring for the many short debts at home.`,
  guide: ['Covered: all short trade debts against one export claim over some years', 'Amount: a part now and the rest later, against the whole claim less a discount', 'Bad debts: with or without recourse, against always without recourse'],
});

function build(rng: Rng): DeskSheet {
  const f = rng.pick(FIRMS);
  const a = rng.pick([discounting, forfaiting])(f);
  return {
    prompt: {
      text: `${a.sales}. It is short of cash. It also needs ${f.kit}, which will be out of date in about three years.\n\n(a) Distinguish between ${a.ask} on three points, and advise ${f.name}. (4 marks)\n(b) Distinguish between an operating lease and a finance lease, and say which one suits ${f.kit}. (3 marks)`,
    },
    conventions: ['No figures are needed. Give each point one or two sentences. Another sound point, with its reason, earns the mark as well.'],
    checkpoints: [],
    answer: [
      { text: [`**(a) ${a.ask.charAt(0).toUpperCase()}${a.ask.slice(1)}**`, ...a.points.map((p, i) => `${i + 1}. ${p}`), '', `**Advice.** ${a.choice}`].join('\n') },
      {
        text: [
          '**(b) Two kinds of lease**',
          '- **Operating lease.** It is short, for less than the life of the asset, and can be ended early. The owner normally bears repairs and the risk that the asset goes out of date, and lets it out again afterwards. The rent is higher for that reason.',
          '- **Finance lease.** It runs for most of the life of the asset and cannot be ended early. The rents pay back nearly the whole price with interest. The user normally bears repairs and insurance. It works much like a loan.',
          '',
          `**Advice.** An operating lease suits ${f.name} here. What it needs, ${f.kit}, will be out of date in about three years. With a short lease it can move on to newer equipment, and the owner is left with the old. The cash saved at the start also helps a firm that is short of money.`,
        ].join('\n'),
      },
    ],
    guide: [
      ...a.guide.map((g) => step(1, `Part (a): ${g}`)),
      step(1, 'Part (a): advice that fits the kind of debts described'),
      step(1, 'Part (b): operating lease: short, can be ended, owner bears repairs and ageing'),
      step(1, 'Part (b): finance lease: most of the life, cannot be ended, like a loan'),
      step(1, 'Part (b): operating lease chosen, because the equipment ages fast'),
    ],
    watch: [
      'Set the two side by side on the **same** point. Two separate descriptions are not a comparison.',
      'Do not say that factoring is always without recourse.',
      'End each part with the advice. It carries a mark of its own.',
    ],
  };
}

const verify = (s: DeskSheet): boolean =>
  s.guide.reduce((sum, g) => sum + g.marks, 0) === 7 && s.checkpoints.length === 0 && FIRMS.some((f) => s.prompt.text.startsWith(f.name) && s.answer[1]?.text.includes(f.kit) === true);

export const claimsUnit = unitOf(2, 'Cash out of debts, and a lease', 'Theory: factoring against bill discounting or forfaiting, and the two kinds of lease, with advice', { build, verify });
