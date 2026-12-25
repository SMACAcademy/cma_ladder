/** R20.d4: a case of words. Four voices at a board meeting on translation and operating exposure; each is judged, corrected and answered with a step. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const PARENTS = ['Kaustubh Paints', 'Padmini Appliances', 'Trinetra Optics', 'Vajra Tools', 'Mandara Ceramics'] as const;

interface Voice {
  says: string;
  verdict: string;
  ground: string;
  /** What the board should do. */
  act: string;
  look: string;
}
const VOICES: Voice[] = [
  { says: '“Our company in Austria shows a translation loss of ₹ 5 crore. So ₹ 5 crore of our cash are gone.”', verdict: '**Wrong.** No cash has moved.', ground: 'The net assets in euros are the same as before. They are only worth fewer rupees at the closing rate. Cash would be touched if the company were sold, or if it paid a dividend at the lower rate.', act: 'Show the difference in the reserve, or in other comprehensive income under Ind AS, and go on judging the company by its earnings.', look: 'no cash has moved, and the place of the difference in the accounts' },
  { says: '“The loss would vanish if we just changed the method of translation. Then the problem is solved.”', verdict: '**Wrong.** Another method changes the figure and not the business.', ground: 'Each method takes other items at the closing rate. The company abroad earns the same euros. Besides, a group is not free in this choice: the standards say which rate belongs to which kind of operation.', act: 'Follow the standard, and explain to readers of the accounts what the difference means.', look: 'method and business told apart, and no free choice under the standards' },
  { says: '“We cover each bill with a forward contract. So our exports are safe from the rate for years to come.”', verdict: '**Only half right.** The bills are safe, later sales are not.', ground: 'A contract fixes the rate for a sum that is agreed. Next year’s contracts start from next year’s forward rate. A lasting fall of the foreign currency reaches the firm after a few months.', act: 'Go on covering the bills, and use the time to change markets, inputs or products.', look: 'cover for bills set against exposure of later years' },
  { says: '“Our fan factory sells only in India and buys only in India. It is the one part of the group without any currency risk.”', verdict: '**Wrong, if fans are imported by others.**', ground: 'When the foreign currency falls, importers can lower their prices. The factory then loses buyers or has to lower its own price, without a single foreign bill.', act: 'Find out what the rivals pay and in which currency. Work out the profit at a rate 10% lower.', look: 'exposure through rivals who import' },
  { says: '“The rupee has lost 5% this year. Our exporters must be earning 5% more in real terms.”', verdict: '**Not proven.** What counts is the real rate.', ground: 'If prices in India have risen by 5% more than abroad, higher costs at home have used up the gain. Only a move beyond this gap changes the footing on which firms compete.', act: 'Compare the move of the rate with the rise of prices in both countries before you plan new sales.', look: 'the real rate, with prices in both countries' },
  { says: '“We get dollars and have a dollar loan. That is two risks. Let us pay back the loan and sleep well.”', verdict: '**Wrong.** The two offset each other.', ground: 'If the dollar falls, the receipts are worth less, but so is the debt. Without the loan, the receipts would stand open. The loan is a natural hedge as long as it is not larger than the receipts can bear.', act: 'Keep the loan, and compare its yearly payments with the yearly net receipts in dollars.', look: 'loan and receipts as two sides that offset each other' },
  { says: '“Every firm has to cover all its currency risks. It is careless not to do so.”', verdict: '**Too strict.** Cover has to earn its cost.', ground: 'At fair prices, cover brings nothing on average, and it costs spreads and work. Owners can spread currency risks over many shares. Cover is worth it if it prevents a crisis, keeps cash for good projects, or saves tax.', act: 'Set a limit for the open sum by asking which loss the firm could bear without giving up its plans.', look: 'reasons for and against cover' },
  { says: '“To be free of this risk, let us build a plant in the country of our buyers at once.”', verdict: '**Worth a look, but not for this reason alone.**', ground: 'Wages and materials in the currency of the sales lower the net receipts that are open. But a plant ties up money for decades and is hard to undo. A supplier in that country, or a loan in that currency, gives a part of the cover at less risk.', act: 'Judge the plant by its cash flows. Begin with purchases and debts in that currency.', look: 'plant as a lasting step, weighed against lighter ones' },
];

function build(rng: Rng): DeskSheet {
  const firm = rng.pick(PARENTS);
  const four = rng.shuffle([...VOICES]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `The board of ${firm} talks about the exchange rate. The group has a company in Austria, exports from two plants, and makes fans for the Indian market. Four members speak:\n${four.map((x, i) => `(${letter(i)}) ${x.says}`).join('\n')}\n\nJudge each statement: is it right, what is the ground, and what should the board do?\n\nThen say in a few sentences who in a group should deal with transaction exposure, translation exposure and operating exposure, and why it is not the same person.`,
    },
    conventions: ['No figures have to be worked out.', 'Rules on accounts are those of India in December 2026.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})** ${x.verdict}\n- **Ground:** ${x.ground}\n- **What to do:** ${x.act}` })),
      { text: '**Who deals with what?**\n- **Transaction exposure: the treasurer.** The sums and dates are known. Netting, forward contracts and options are the treasurer’s tools.\n- **Translation exposure: the head of accounts, with the finance head.** It is about rules and about readers of the accounts. Cover is needed only if a limit in a loan contract or a sale is near.\n- **Operating exposure: the heads of marketing, purchasing and production, led by the board.** It grows out of markets, prices, suppliers and plants, and it lasts for years. No contract with a bank can replace these decisions.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Statement (${letter(i)}) judged, with a step for the board`), step(1, `Statement (${letter(i)}): ${x.look}`)]),
      step(1, 'Three kinds of exposure given to three desks, with the reason'),
    ],
    watch: [
      'Say first whether the statement is right, and then why.',
      'Ask each time: is it about cash, about books, or about later trade?',
      'A step for the board has to be something it can really do.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = VOICES.filter((x) => s.prompt.text.includes(x.says));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.verdict) && a.text.includes(x.ground) && a.text.includes(x.act)) && s.guide.some((g) => g.text.endsWith(x.look)));
}

export const theoryUnit = unitsFor('R20')(4, 'Four voices at the board table', 'Statements on translation, operating exposure and cover, each judged with its ground and a step, and who in a group deals with which exposure', { build, verify });
