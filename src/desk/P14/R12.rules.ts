/** R12.d4: a case without sums. A treasurer’s four sentences on money from abroad are judged by the rules in force in December 2026; then receipts, investors or the choice of a route. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Claim { say: string; right: boolean; why: string }
const LOAN: Claim[] = [
  { say: 'We may borrow the $ 60 million abroad for two years in one sum, although three years are the rule, because we make machines and owe nothing abroad so far.', right: true, why: 'Manufacturers may borrow for one to three years on average, as long as not more than $ 150 million of such loans is outstanding.' },
  { say: 'We draw the money on Monday and send the papers for the loan registration number on Friday.', right: false, why: 'No money may be drawn before the Reserve Bank has given the number. The papers go through the company’s bank.' },
  { say: 'The loan must be in dollars, since foreigners may not lend in rupees.', right: false, why: 'An external commercial borrowing may be in rupees too. The lender then bears the exchange risk and will ask for a higher rate.' },
  { say: 'We draw the money in May but pay nothing back for two years, so the first return on the loan is due in two years.', right: false, why: 'The drawing is reported too, within seven days after the end of May. After that, each month with a payment needs a return.' },
];
const USE: Claim[] = [
  { say: 'If money is left over, we buy plots at the ring road and sell them later.', right: false, why: 'Money borrowed abroad may not be used to trade in land.' },
  { say: 'We can lend a part of the money to our sister company, although it runs a chit fund.', right: false, why: 'What is closed for the borrower is closed for lending on as well, and chit funds are on that list.' },
  { say: 'With a net worth of ₹ 5,000 crore we may owe more than $ 1 billion abroad if our debts in India are small.', right: true, why: 'The higher of two limits counts: $ 1 billion abroad, or debts of 300% of net worth in India and abroad together. Here the second allows up to ₹ 15,000 crore.' },
  { say: 'The Reserve Bank sets one highest rate for all foreign loans, so the bank cannot ask too much.', right: false, why: 'The old ceiling for all loans was dropped in February 2026. The cost has to be in line with the market, and the company must bargain for itself. Only loans below three years on average still have a ceiling, that of trade credits.' },
];
const EQUITY: Claim[] = [
  { say: 'If a fund from Oslo takes 7% of our unlisted subsidiary, this is portfolio investment, as it is below 10%.', right: false, why: 'The border of 10% holds for listed companies. In an unlisted company every foreign holding is direct investment.' },
  { say: 'We can sell shares for depository receipts well below the price at home, so that the issue surely succeeds.', right: false, why: 'The price may not be lower than the lowest one that the rules allow for a like issue to investors in India.' },
  { say: 'The shares behind our receipts are kept in Mumbai, so they do not count as foreign holdings.', right: false, why: 'They count towards the limit on foreign holdings, wherever the custodian has its seat.' },
  { say: 'The holder of 11%, a direct investor from Lyon, remains one if a new issue lowers this part to 9%.', right: true, why: 'What was direct investment in a listed company stays so, even if the part falls below 10%.' },
];
const BOND: Claim[] = [
  { say: 'Our convertible bond in dollars is equity from the first day, so exchange rates do not matter.', right: false, why: 'Until it is changed into shares it is a debt in dollars. If the share does badly, it stays one until it is repaid.' },
  { say: 'Our holding company can sell a bond that is exchanged for our shares, which it already owns.', right: true, why: 'This is a foreign currency exchangeable bond. The shares exist, so our number of shares does not change.' },
  { say: 'If we sell euro commercial paper through dealers, they must take what nobody buys.', right: false, why: 'Dealers only try to place it. Banks that promise to take unsold notes are part of a note issuance facility, and they ask a fee for this.' },
  { say: 'The commitment fee of the syndicated loan ends for each dollar on the day when we draw it.', right: true, why: 'It is paid on the part not drawn. On the part drawn, interest is due.' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Part[] = [
  {
    ask: '(b) The board has heard of three levels of American depository receipts. Explain them so that it can choose. (3 marks)',
    title: '(b) Three levels',
    points: ['**Level I.** The receipts are traded between dealers and not on an exchange. Few papers are needed. The name becomes known, but no new money comes in.', '**Level II.** The receipts are listed on an American exchange, and the company follows the reporting duties there. It still brings no new money, as old shares stand behind the receipts.', '**Level III.** New shares are offered to the American public and listed. It brings money and asks for the fullest papers. If money is wanted quickly from large institutions only, a private placement is the shorter way.'],
    guide: ['Level I: between dealers, few papers, no money', 'Level II: listed, reporting duties, no money', 'Level III: new shares for the public, full papers'],
  },
  {
    ask: '(b) A foreign maker of the same goods would take 26%, or foreign funds would buy the same part on the exchange after a new issue. Compare the two for the company in three points. (3 marks)',
    title: '(b) Partner or funds',
    points: ['**Say in the business.** The partner will want a seat on the board and can block important decisions with more than a quarter of the votes. Funds vote, but stay out of daily business.', '**What comes with the money.** The partner can bring know-how, suppliers and customers, but may also be a rival. Funds bring money and a livelier market for the share.', '**How long it stays.** A partner cannot leave in a day. Funds can, and then the share price falls just when money is needed.'],
    guide: ['Votes and seats of a partner against distant funds', 'Know-how and rivalry against money only', 'A lasting stake against one that can be sold in a day'],
  },
  {
    ask: '(b) The treasurer adds: “At 5% in dollars against 9% in rupees, the choice is clear.” Answer in three points. (3 marks)',
    title: '(b) Is 5% less than 9%?',
    points: ['**The dollar can get dearer.** Loan and interest are bought at the rates of later years. With a rise of 4% a year, the cost is 1.05 × 1.04 − 1 = 9.2%.', '**Fees and tax belong to the cost.** An arrangement fee lowers the money received, and a clause may put the tax on interest on the borrower. Only the all-in cost can be compared.', '**The income decides on the risk.** If the company earns dollars, a dearer dollar raises its income too. If it earns rupees, it needs cover, and the price of cover belongs to the cost as well.'],
    guide: ['Exchange rate on loan and interest', 'Fees and tax in the all-in cost', 'Currency of the income, or the price of cover'],
  },
];
const FIRMS = ['Narmada Presses', 'Chambal Machine Tools', 'Sabarmati Pumps', 'Godavari Compressors', 'Betwa Engines'] as const;

function build(rng: Rng): DeskSheet {
  const firm = rng.pick(FIRMS);
  const claims = rng.shuffle([rng.pick(LOAN), rng.pick(USE), rng.pick(EQUITY), rng.pick(BOND)]);
  const second = rng.pick(SECOND);
  return {
    prompt: { text: `${firm}, a listed maker of machines, plans to raise money abroad. The treasurer has written down four sentences for the board:\n${claims.map((c) => `- ${c.say}`).join('\n')}\n\n(a) Judge each sentence and give the reason. (4 marks)\n${second.ask}` },
    conventions: ['Go by the rules in force in December 2026. What is not mentioned is in order.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four sentences**', ...claims.map((c, i) => `${i + 1}. **${c.right ? 'Right' : 'Wrong'}.** ${c.why}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...claims.map((c, i) => step(1, `Part (a), sentence ${i + 1}: ${c.right ? 'right' : 'wrong'}, with the rule behind it`)), ...second.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      '“Right” or “wrong” alone earns little. The reason carries the marks.',
      'The rules on borrowing changed in February 2026. Older notes speak of other limits.',
      'Listed or not listed: the border of 10% depends on it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const all = [LOAN, USE, EQUITY, BOND];
  const asked = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const fits = asked.every((t, i) => { const c = all.flat().find((x) => x.say === t); return c !== undefined && (points[i] ?? '').startsWith(`${i + 1}. **${c.right ? 'Right' : 'Wrong'}.**`) && (points[i] ?? '').endsWith(c.why); });
  return fits && asked.length === 4 && points.length === 7 && s.guide.length === 7 && s.checkpoints.length === 0 && all.every((g) => g.filter((c) => asked.includes(c.say)).length === 1);
}

export const rulesUnit = unitsFor('R12')(4, 'Case: a treasurer’s four sentences', 'Borrowing, use of the money, foreign holdings and bonds judged by the rules, then levels of receipts, partner or funds, or a low rate in dollars', { build, verify });
