/** V04.d4: a case without figures to work out. Three remarks from a board meeting about inflation, each to be put right. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case { firm: string; thing: string; one: string; input: string; stock: string; buyer: string; ask: string }
const CASES: Case[] = [
  { firm: 'Himgiri Dairies', thing: 'a plant for milk powder', one: 'plant', input: 'milk', stock: 'powder in the store and unpaid bills of shops', buyer: 'a chain of sweet shops', ask: 'a five-year contract at one price' },
  { firm: 'Navrang Dyes', thing: 'a new dye house', one: 'dye house', input: 'steam and chemicals', stock: 'dyes, chemicals and cloth in work', buyer: 'a garment maker', ask: 'a four-year contract at one price' },
  { firm: 'Vayu Fans', thing: 'an assembly line for ceiling fans', one: 'line', input: 'copper', stock: 'copper wire and fans waiting for the summer', buyer: 'a housing board', ask: 'a three-year contract at one price' },
  { firm: 'Annapurna Flour Mills', thing: 'a roller mill', one: 'mill', input: 'wheat and power', stock: 'wheat bought at harvest for the whole year', buyer: 'a biscuit maker', ask: 'a four-year contract at one price' },
  { firm: 'Lohit Forgings', thing: 'a forging press', one: 'press', input: 'steel and gas', stock: 'steel bars and parts that wait for their buyers', buyer: 'a tractor maker', ask: 'a five-year contract at one price' },
  { firm: 'Kusum Remedies', thing: 'a line for tablets', one: 'line', input: 'active ingredients from abroad', stock: 'ingredients that must be held for months of testing', buyer: 'a group of State hospitals', ask: 'a three-year contract at one price' },
];

interface Remark { id: string; says: (x: Case) => string; title: string; put: (x: Case) => string; guide: [string, (x: Case) => string] }
const REMARKS: Remark[] = [
  {
    id: 'rate',
    title: 'One rate of 15% for everything',
    says: () => 'We want 10% in real terms, and prices rise by 5%. So 15% is the rate for all our sheets, whatever they contain.',
    put: () => 'Two faults. The gain itself is paid in rupees that have lost value, so the rates are multiplied: 1.10 × 1.05 − 1 = 15.5%. And this money rate fits only flows that hold the rise in prices. A sheet at today’s prices needs the real rate of 10%.',
    guide: ['Rates multiplied, not added: 15.5%', () => 'Money rate only for money flows, real rate for flows at today’s prices'],
  },
  {
    id: 'alike',
    title: 'Inflation lifts everything alike',
    says: (x) => `Inflation lifts our receipts and our costs alike. It cannot harm the new ${x.one}.`,
    put: (x) => `This holds only if every line rises with general prices, and the rate as well. Here ${x.input} may rise faster than the selling price, and then the margin gets thinner. Tax savings from depreciation do not rise at all, so tax takes a larger share of the real cash.`,
    guide: ['True only on the condition that all lines rise with general prices', (x) => `Lines for which it fails, such as ${x.input} and the tax saved by depreciation`],
  },
  {
    id: 'depreciation',
    title: 'Raise the depreciation',
    says: (x) => `The next ${x.one} will cost far more. So we should raise the yearly depreciation in the sheet with prices.`,
    put: (x) => `In the sheet, depreciation has only one task: it lowers taxable profit. For this the tax rules take the price that was paid, so the yearly amounts stay as they are and go with the money rate. The dearer ${x.one} of a later time is a project of its own. What the board means is that it should not pay out all profit, which is a matter of dividends and not of net present value.`,
    guide: ['Depreciation counts only through tax, and tax follows the price that was paid', (x) => `Buying the next ${x.one} is a decision of its own; keeping back profit is a matter of dividends`],
  },
  {
    id: 'stock',
    title: 'Leave out working capital',
    says: () => 'Working capital comes back to us at the end. We can leave it out of the sheet.',
    put: (x) => `It comes back late, and money that is tied up earns nothing. While prices rise, the need grows even if the quantity does not: here ${x.stock} cost more each year. So the sheet needs the first sum, each later addition at the start of the year that needs it, and the last level as an inflow at the end.`,
    guide: ['The time during which the money is tied up has a cost', (x) => `The need grows with prices, here through ${x.stock}; additions are outflows, the last level an inflow`],
  },
  {
    id: 'fixed',
    title: 'A fixed price as protection',
    says: (x) => `We should offer ${x.buyer} ${x.ask}. A fixed price protects us from inflation.`,
    put: (x) => `It protects ${x.buyer}. For ${x.input}, the firm would go on paying prices that rise, while its receipt stays the same number of rupees and buys less each year. If the contract is wanted, the price must cover the rising costs of all its years. Or a clause should let it follow an index.`,
    guide: [`The buyer is protected; the seller’s costs rise against a fixed receipt`, () => 'A price that covers the costs of all years, or a clause tied to an index'],
  },
  {
    id: 'careful',
    title: 'The bank’s rate, to be careful',
    says: () => 'Let us keep the flows at today’s prices and still use the bank’s rate. That is the careful way.',
    put: (x) => `The bank’s rate is a money rate. It takes inflation off flows that never had it in them, so the ${x.one} looks poorer than it is. This is a mistake with a known direction, and it turns down sound projects, above all long ones. Care belongs in the estimates: the board should ask at which rise of ${x.input} the net present value would be nil.`,
    guide: ['Inflation is taken off twice, so sound projects are refused', (x) => `Doubt is shown by varying the estimates, such as the rise of ${x.input}`],
  },
];

const three = (rng: Rng): Remark[] => {
  const pool = [...REMARKS];
  return [0, 1, 2].map(() => pool.splice(rng.int(0, pool.length - 1), 1)[0] as Remark);
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const rs = three(rng);
  const low = (g: string) => (/^[A-Z][a-z]/.test(g) ? `${g.charAt(0).toLowerCase()}${g.slice(1)}` : g);
  return {
    prompt: {
      text: `${x.firm} plans ${x.thing}. Its main input is ${x.input}. Prices rise by about 5% a year, and ${x.input} may well rise faster. At the board meeting, three directors make these remarks:\n\n${rs.map((r, i) => `${i + 1}. “${r.says(x)}”`).join('\n')}\n\n(a) Comment on each remark and put it right. (2 marks each)\n(b) Should the sheet for the ${x.one} be prepared in money terms or in real terms? Give a reason. (1 mark)`,
    },
    conventions: ['Give each remark three or four sentences, and link them to the case. No sheet has to be prepared.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) The three remarks**', ...rs.map((r, i) => `${i + 1}. **${r.title}.** ${r.put(x)}`)].join('\n') },
      { text: `**(b) Money terms.** ${x.input.charAt(0).toUpperCase()}${x.input.slice(1)} and the selling price rise at different rates, and depreciation does not rise. In money terms each line can follow its own path, and one money rate discounts them all. Real terms would give the same value, but every line would first need its own correction. They are the shorter way only if all lines rise with general prices.` },
    ],
    guide: [
      ...rs.flatMap((r, i) => [step(1, `Remark ${i + 1}: ${low(r.guide[0])}`), step(1, `Remark ${i + 1}: ${low(r.guide[1](x))}`)]),
      step(1, 'Part (b): money terms, since the lines rise at different rates'),
    ],
    watch: [
      'Say what is wrong and what is right. “This is not correct” alone earns nothing.',
      'Use the main input and the goods of the case in your comments.',
      'Flow and rate go together. Name both when you speak of one.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const said = REMARKS.filter((r) => CASES.some((x) => s.prompt.text.startsWith(x.firm) && s.prompt.text.includes(r.says(x))));
  const text = s.answer.map((p) => p.text).join('\n');
  return said.length === 3 && said.every((r) => text.includes(`**${r.title}.**`)) && s.checkpoints.length === 0 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1);
}

export const theoryUnit = unitsFor('V04')(4, 'Case: three remarks about rising prices', 'Three remarks from a board meeting put right, and the choice between money terms and real terms', { build, verify });
