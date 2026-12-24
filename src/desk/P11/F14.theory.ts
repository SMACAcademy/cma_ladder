/** F14.d4: theory. Where six deals belong for two kinds of enterprise, and how Ind AS 7 differs from AS 3. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './F10.kit';

type Deal = readonly [text: string, maker: string, lender: string, why: string];
const SPLIT: Deal[] = [
  ['Interest paid on borrowings', 'Financing', 'Operating', 'For a maker it is a cost of raising money. For a lender, money is what it trades in.'],
  ['Interest received on loans given', 'Investing', 'Operating', 'For a maker it is a return on spare money. For a lender it is the revenue of the main business.'],
  ['Dividend received on shares held', 'Investing', 'Operating', 'For a maker it is a return on an investment. For a lender that deals in securities it is part of the main business.'],
];
const SAME: Deal[] = [
  ['Dividend paid to its own shareholders', 'Financing', 'Financing', 'It rewards those who gave the capital, whatever the business is.'],
  ['An office building bought for own use', 'Investing', 'Investing', 'It is a long-term asset for both.'],
  ['Debentures redeemed', 'Financing', 'Financing', 'A long-term borrowing is paid back.'],
  ['Old computers sold', 'Investing', 'Investing', 'The price of a long-term asset is investing for both.'],
];
const OUT: Deal[] = [
  ['Debentures turned into equity shares', 'Not shown', 'Not shown', 'No cash moves. The deal is described elsewhere in the accounts.'],
  ['Bonus shares issued out of reserves', 'Not shown', 'Not shown', 'Reserves become capital, and no cash moves.'],
  ['A building taken over in exchange for shares', 'Not shown', 'Not shown', 'No cash moves. The deal is described elsewhere in the accounts.'],
];
const DIFFERENCES = [
  ['extraordinary items', '**Extraordinary items.** AS 3 shows them on separate lines within each group. Ind AS 7 has none, as Ind AS does not allow any item to be called extraordinary.'],
  ['bank overdrafts', '**Bank overdrafts.** Under Ind AS 7 an overdraft repayable on demand is part of cash and cash equivalents if it belongs to the regular management of cash. AS 3 has no such rule.'],
  ['changes in financing liabilities', '**Movement in borrowings.** Ind AS 7 asks for a note on how liabilities from financing changed, with cash and non-cash changes apart. AS 3 does not.'],
  ['changes in a holding without loss of control', '**Shares in a subsidiary.** Under Ind AS 7, buying or selling some shares of a subsidiary without losing control is financing. AS 3 does not deal with this.'],
] as const;

function build(rng: Rng): DeskSheet {
  const deals = rng.shuffle([...rng.shuffle(SPLIT).slice(0, 2), ...rng.shuffle(SAME).slice(0, 1), ...rng.shuffle(OUT).slice(0, 1)]);
  const three = rng.shuffle(DIFFERENCES).slice(0, 2);
  const [maker, lender] = rng.pick([['Konkan Pumps Ltd', 'Konkan Finance Ltd'], ['Saveri Tyres Ltd', 'Saveri Credit Ltd'], ['Doab Cycles Ltd', 'Doab Capital Ltd']] as const);
  return {
    prompt: {
      text: `${maker} makes goods, and ${lender} lends money and deals in securities.\n\n(a) Under which group does each of these appear in the cash flow statement of each company under AS 3? Give a reason. (4 marks)\n${deals.map((d, i) => `${i + 1}. ${d[0]}`).join('\n')}\n\n(b) How does Ind AS 7 differ from AS 3 on ${three[0]![0]} and on ${three[1]![0]}? Name one point on which the two agree. (3 marks)`,
    },
    conventions: ['Answer in short sentences. No figures are needed. Another sound reason earns the mark as well.'],
    checkpoints: [],
    answer: [
      { text: '**(a) Where each deal belongs**', tables: [{ head: ['Deal', maker, lender, 'Reason'], rows: deals.map((d) => [d[0], d[1], d[2], d[3]]) }] },
      { text: `**(b) Ind AS 7 beside AS 3**\n${three.map((d, i) => `${i + 1}. ${d[1]}`).join('\n')}\n3. **Agreement.** Both allow the direct and the indirect method. For a company that is not a financial enterprise, both put interest and dividends paid under financing, and interest and dividends received under investing. Either point will do.` },
    ],
    guide: [
      ...deals.map((d, i) => step(1, `Deal ${i + 1}, ${d[0].charAt(0).toLowerCase()}${d[0].slice(1)}: right group for both companies, with a reason`)),
      step(1, `Difference on ${three[0]![0]}`),
      step(1, `Difference on ${three[1]![0]}`),
      step(1, 'One point on which the two standards agree'),
    ],
    watch: [
      'Only interest paid, and interest and dividends received, change their place for a finance company. Dividends paid do not.',
      'A deal without cash is left out altogether. Do not show it as an outflow and an inflow.',
      'In (b) say what each standard asks for. “They are different” earns nothing.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const rows = s.answer[0]?.tables?.[0]?.rows ?? [];
  const all = [...SPLIT, ...SAME, ...OUT];
  return s.guide.reduce((n, g) => n + g.marks, 0) === 7 && rows.length === 4 && rows.every((r, i) => s.prompt.text.includes(`${i + 1}. ${r[0]}`) && all.some((d) => d[0] === r[0] && d[1] === r[1] && d[2] === r[2]));
}

export const theoryUnit = unitsFor('F14')(4, 'Two companies and two standards', 'The place of four deals for a maker and for a lender, and how Ind AS 7 differs from AS 3', { build, verify });
