/** R19.d4: a case of words. Four customers at the counter of a bank; for each the deals that the bank makes, who bears the cost, and a word of advice. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const BANKS = ['Kanakadhara Bank', 'Saptarishi Bank', 'Neelkanth Bank', 'Deepstambh Bank'] as const;

interface Request {
  tell: string;
  deals: string;
  bears: string;
  advice: string;
  /** For the guide. */
  look: string;
  why: string;
}
const REQUESTS: Request[] = [
  { tell: '“I export mangoes and have sold you dollars for September. The buyer has paid now, in July. Please take the dollars today at the agreed rate.”', deals: 'The bank takes the dollars at the contract rate, **sells them spot and buys them back forward** for September.', bears: 'The customer bears the loss of this **swap** or gets its gain, and pays or gets **interest** on the gap between the contract rate and the spot rate.', advice: 'Compare the cost with what rupees of today save. The dollars could also wait on the currency account until September.', look: 'swap by the bank: sale at spot and purchase forward', why: 'swap difference and interest on the outlay for the customer' },
  { tell: '“I bought euros forward for a machine, for today. The machine will come in two months. Just change the date in your book, please.”', deals: 'The bank **cancels the old contract** at the spot rate of today and **makes a new one** at the two-month rate of today. Both are done in one step. This is a rollover on the due date, which the rules allow.', bears: 'The customer pays or gets the **difference** between the old rate and the spot bid today. The new rate makes up for it in two months.', advice: 'Plan for the cash of today. The old rate cannot simply run on, as it would hide a loan from one side to the other.', look: 'cancellation and a new contract, not a change of date', why: 'difference in cash today and a new rate later' },
  { tell: '“I sold you pounds for yesterday. I forgot all about it, and the pounds have not come. The pound has fallen, so you owe me money!”', deals: 'The bank **closes the contract on its own** within three working days after the due date, at the spot ask of that day.', bears: 'After the due date the customer has as a rule **no claim to a gain**, but bears a loss and the cost of the swap for these days.', advice: 'Explain the reason at once. If it lay beyond the control of the customer, the bank may pass the gain on.', look: 'contract closed by the bank within three working days', why: 'gain kept back, while loss and swap cost are charged' },
  { tell: '“I am to pay for a shipload of timber some time in March, on the day it lands. I want one rate now for all of March.”', deals: 'The bank makes a contract with a **period of choice** of one month, at one rate for all its days.', bears: 'The customer gets the rate of the day that is **worst for the bank**: the highest ask of March. This is the price of the free choice.', advice: 'Remember that the customer may choose the day but **must deal**. It is not an option. A longer period than one month is not allowed.', look: 'one contract for any day of the month', why: 'highest ask of the period, as the bank does not know the day' },
  { tell: '“I bought yen forward for May. Now, in March, the order is called off. I do not need the yen at all.”', deals: 'The bank makes the **opposite deal for May**: it buys the yen back at its forward bid for the two months that are left.', bears: 'The customer gets or pays the **difference** between this rate and the contract rate. If the yen has risen, it is a gain.', advice: 'Cancel now instead of waiting. A contract without a bill behind it is a bet on the rate.', look: 'opposite deal at the forward bid for the time left', why: 'difference between the two rates, to be got or paid' },
  { tell: '“I export carpets and have sold you US $ 1,00,000 for today. Only US $ 70,000 has come. The rest will come in a month. What now?”', deals: 'US $ 70,000 is **delivered at the contract rate**. For US $ 30,000 the old contract is **closed at the spot ask**, and a new one is made at the one-month bid.', bears: 'The customer gets or pays the difference on US $ 30,000 today. The other part is not touched.', advice: 'Give the bank an order for each part today. A part without an order is closed by the bank later, and a gain on it is lost.', look: 'delivery of one part and extension of the other', why: 'difference on the extended part only' },
  { tell: '“I bought dollars forward at ₹ 96. Today is the day, and in the market they cost ₹ 93. I will buy there. Please tear up our contract.”', deals: 'The bank can cancel, but then it **buys the dollars back at its spot bid**, near ₹ 93.', bears: 'The customer pays the **difference of about ₹ 3** per dollar. With the purchase in the market, the dollars cost about ₹ 96 again, and the spread on top.', advice: 'Use the contract. Whoever wants the choice between two rates has to buy an option and pay a premium for it.', look: 'cancellation at the spot bid', why: 'difference of about ₹ 3, so nothing is saved' },
  { tell: '“I cancelled my forward sale last week, since the dollar was falling. Now it has turned, and I want the same contract for the same bill again.”', deals: 'As at December 2026, the bank **may not book a cancelled contract with the rupee again**. Another bank may not do so either. Only a rollover on the due date, in one step, is allowed.', bears: 'The customer stays open on this bill, with the full **risk of the rate** until the money comes.', advice: 'Do not use cancellations to play with the rate. The rule dates from 10 October 2026 and can change again, so ask before each step.', look: 'no new booking of a cancelled contract', why: 'risk of the rate back with the customer' },
];

function build(rng: Rng): DeskSheet {
  const bank = rng.pick(BANKS);
  const four = rng.shuffle([...REQUESTS]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `You work at the foreign exchange counter of ${bank}. Four customers come in one after the other:\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nFor each customer, say which deals the bank makes, who bears or gets the difference, and what you advise.\n\nThen explain in a few sentences why a bank cannot let customers change dates and rates as they like.`,
    },
    conventions: ['No figures have to be worked out.', 'The rules are those in force in India in December 2026. Charges differ from bank to bank and are left out.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Deals:** ${x.deals}\n- **Who bears it:** ${x.bears}\n- **Advice:** ${x.advice}` })),
      { text: '**Why dates and rates cannot be changed at will**\nFor each contract with a customer, the bank has made an opposite deal in the market for the same day. Its profit is the small margin between the two. If the customer comes on another day, or not at all, the deal in the market stands, and the bank has to buy or sell at the rates of that day. Somebody has to bear the difference. It is the customer who has changed the plan, so the customer bears it, or gets it if it is a gain and the order came in time. Old rates that run on would hide losses in the books of both sides.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Customer (${letter(i)}): ${x.look}`), step(1, `Customer (${letter(i)}): ${x.why}; and fitting advice`)]),
      step(1, 'Link: cover of the bank in the market, whose cost falls on the one who changes the plan'),
    ],
    watch: [
      'Name the deal of the bank first: buying or selling, today or later.',
      'A forward contract binds. Only an option leaves a choice.',
      'Say on which day the difference is paid.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const used = REQUESTS.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.deals) && a.text.includes(x.bears) && a.text.includes(x.advice)) && s.guide.some((g) => g.text.endsWith(x.look)) && s.guide.some((g) => g.text.includes(x.why)));
}

export const theoryUnit = unitsFor('R19')(4, 'Four customers at the counter', 'Deals of the bank, the bearer of the difference and advice in four cases of early, late and cancelled forward contracts', { build, verify });
