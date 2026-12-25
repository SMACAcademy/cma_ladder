/** V20.d4: a case of words. Four companies, and for each the way of valuing that fits, the reason, and what would go wrong with another way. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Case { group: string; firm: string; facts: string; method: string; reason: string; trap: string; look: string }
const CASES: readonly Case[] = [
  { group: 'lender', firm: 'Vishwas Gramin Finance Ltd', facts: 'It lends to small farms. Its loans stand in the books near their market value. Four listed lenders of a like kind are known, with their returns on equity', method: 'Price to book value of like lenders', reason: 'Net assets are the raw material of a lender, and the books show them near their real value. The multiple has to be set against the return on equity: a lender that earns more than its holders require deserves more than book value.', trap: 'EBITDA leaves out interest, which is the main cost of this trade. A free cash flow is hard to define, as new loans to customers are at once investment and business.', look: 'book value near market value; interest is a cost of the trade' },
  { group: 'lender', firm: 'Kuber Housing Loans Ltd', facts: 'It gives home loans and pays for them with bonds. It has written off its bad loans with care. Rivals are listed', method: 'Price to book value of like lenders', reason: 'Its assets are claims in rupees, and after careful write-offs the books show what they are worth. Growth needs new equity, so book value and return on it drive the value.', trap: 'The value of the firm to EBITDA has no meaning here: bonds are the material it works with and not only a way to finance it.', look: 'claims in rupees near their value; bonds are raw material' },
  { group: 'loss', firm: 'Zaika Kitchens Ltd', facts: 'It delivers meals and doubles its sales each year. It still makes a loss. Three listed rivals of a like size expect the same margins later on', method: 'Price to sales of like firms', reason: 'There is no profit yet to which a price could be related, and hardly any assets. Sales are the only figure that can be compared. The rivals expect like margins, which is the condition for this multiple.', trap: 'A price-earnings ratio on a loss has no meaning. And a high multiple of sales helps nobody if the margins never come, so the way to a profit needs a check.', look: 'no profit yet; like margins as the condition' },
  { group: 'loss', firm: 'Pathshala Online Ltd', facts: 'It sells courses through the internet. Its owners say when a profit will come, but not how. Its rivals have like sales for each customer', method: 'Price to sales of like firms, with great care', reason: 'Without profit, dividends or assets, sales are the last base left. The result is a rough range at best, and it leans fully on the mood of the market towards such firms.', trap: 'A cash flow forecast would put nearly all of the value into a terminal value that nobody can support. It is still useful to ask what would have to happen for the price to be right.', look: 'only sales can be compared; rough range' },
  { group: 'plan', firm: 'Sagarmala Port Ltd', facts: 'It builds a port over three years. Ships will then fill it over five years, under contracts that are already signed. No like port is listed', method: 'Free cash flow to the firm, year by year', reason: 'Each year is different: first spending, then rising income. Only a forecast year by year can show this, and signed contracts make it possible. As debt will be large at first and then fall, the flow to the firm is easier to handle than that to equity.', trap: 'A multiple of this year’s figures would value a building site. Dividends will not come for years.', look: 'years differ, contracts allow a forecast, debt changes' },
  { group: 'plan', firm: 'Tamra Mines Ltd', facts: 'Its copper mine will be empty in nine years. Output and costs are known, and the land has to be made good at the end', method: 'Free cash flow of nine years, without a value for ever after', reason: 'The end is known, so there is no terminal value by growth. The cost of making the land good is a last flow below nil. The price of copper is the great unknown, so several prices have to be tried.', trap: 'Any multiple takes for granted that the business goes on. It would give far too high a value.', look: 'known end, last cost, several copper prices' },
  { group: 'debt', firm: 'Vajra Cement Ltd', facts: 'A buyer wants the whole company with its large loans. Its listed rivals have plants of the same kind and age, but much less debt', method: 'Value of the firm to EBITDA of like firms', reason: 'EBITDA is earned before interest, and the value of the firm contains the loans. So plants with much and with little debt can be compared. The loans then come off to find the price of the shares.', trap: 'A price-earnings ratio of rivals with little debt would not fit, as interest and risk of the shares are quite different here.', look: 'debt differs; whole firm is bought; loans come off after' },
  { group: 'debt', firm: 'Doorvani Networks Ltd', facts: 'It runs a phone network. Its rivals write off their networks over 8 to 20 years and borrow very different sums', method: 'Value of the firm to EBITDA of like firms', reason: 'Profit after depreciation and interest cannot be compared between these firms. EBITDA is taken before both. As networks need constant renewal, the spending on them has to be looked at beside the multiple.', trap: 'With a price-earnings ratio, the firm with the longest life in its books would look best, though it earns no more cash.', look: 'depreciation and debt differ; renewal to be checked' },
  { group: 'payout', firm: 'Shanti Power Ltd', facts: 'It runs dams at prices set by the state. For twenty years it has paid out about 70% of its profit, and its dividends have grown by 5% a year. The buyer wants 200 shares', method: 'Dividends with steady growth', reason: 'The payout is steady, growth is modest and can last, and a small holder can only receive what is paid out. All conditions of the model are met.', trap: 'A free cash flow to equity would look at what could be paid. A holder of 200 shares cannot change the payout.', look: 'steady payout, lasting growth, small holder' },
  { group: 'payout', firm: 'Tijori Lockers Ltd', facts: 'It earns ₹ 40 a share, needs almost nothing for new plant, pays ₹ 3 and piles up cash. A fund wants to buy the whole company', method: 'Free cash flow to equity', reason: 'The dividend says nothing about what the company could pay. A buyer of the whole can change the payout, so the cash that is left after investment is the right base. The cash pile is added.', trap: 'A dividend model on ₹ 3 would leave most of the profit out of the value.', look: 'dividend far below ability to pay; control; cash added' },
];

function build(rng: Rng): DeskSheet {
  const groups = rng.shuffle([...new Set(CASES.map((c) => c.group))]).slice(0, 4);
  const four = groups.map((g) => rng.pick(CASES.filter((c) => c.group === g)));
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `A young analyst has valued four companies in the same way, each at 18 times its earnings of last year. A senior colleague sends the paper back: “Choose the way of valuing that fits each company.”\n${four.map((c, i) => `(${letter(i)}) **${c.firm}:** ${c.facts}.`).join('\n')}\n\nName for each company the way of valuing that fits best, and give your reasons. Say also what would go wrong with another way (1½ marks each).\n(e) Why is it still good to use a second method? (1 mark)`,
    },
    conventions: ['Three to five sentences for each company are enough.'],
    checkpoints: [],
    answer: [
      ...four.map((c, i) => ({ text: `**(${letter(i)}) ${c.firm}: ${c.method.charAt(0).toLowerCase()}${c.method.slice(1)}.** ${c.reason}\nWith another way: ${c.trap}` })),
      { text: '**(e) A second method**\nMethods fail in different ways. Cash flows and dividends rest on one’s own forecast, multiples on the mood of the market. If two results lie far apart, one of the inputs deserves a closer look. The two should not simply be averaged.' },
    ],
    guide: [
      ...four.flatMap((c, i) => [step(0.5, `Company (${letter(i)}), way: ${c.method.charAt(0).toLowerCase()}${c.method.slice(1)}`), step(1, `Company (${letter(i)}), reasons, with what goes wrong in another way: ${c.look}`)]),
      step(1, 'Methods fail in different ways, so a gap shows where to look'),
    ],
    watch: [
      'Start from the facts: is there a profit, a dividend, a plan for some years, a like firm? Then choose.',
      'Another way can also earn marks if you defend it from the facts of the case.',
      'Name the condition that each method needs, and show that it is met here.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = CASES.filter((c) => s.prompt.text.includes(c.facts));
  return used.length === 4 && new Set(used.map((c) => c.group)).size === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((c) => s.answer.some((a) => a.text.includes(c.reason) && a.text.includes(c.firm)) && s.guide.some((g) => g.text.endsWith(c.look)));
}

export const methodsUnit = unitsFor('V20')(4, 'Four companies, four ways', 'The fitting way of valuing for four companies, with reasons and the trap of another way, and the use of a second method', { build, verify });
