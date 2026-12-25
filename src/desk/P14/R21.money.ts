/** R21.d3: a case without sums. A bank explains to its customers which system or which money is meant in four situations, and compares the digital rupee with a note, a deposit or a wallet. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Need { say: string; name: string; why: string }
const SEND: Need[] = [
  { say: 'A builder has to pay ₹ 85 lakh for steel today. The seller loads the truck only when the money is finally there.', name: 'RTGS', why: 'It is made for sums from ₹ 2 lakh. Each payment is settled at once and one by one, and is final. The Reserve Bank runs it.' },
  { say: 'A mill pays 2,400 wages on one day.', name: 'NACH', why: 'One file with all payments goes through the mass clearing of the National Payments Corporation of India.' },
  { say: 'A tenant sends ₹ 18,000 to the landlord. Account number and bank code are known, and some hours do not matter.', name: 'NEFT', why: 'It takes any sum and settles in batches every half-hour, day and night. The Reserve Bank runs it.' },
  { say: 'A power company draws different sums from 30,000 accounts on the seventh of every month. The holders have agreed.', name: 'NACH with mandates', why: 'A standing consent lets the company collect many sums in one run.' },
];
const COUNTER: Need[] = [
  { say: 'A customer scans the code of a tailor and pays ₹ 650 straight from the savings account.', name: 'UPI', why: 'It moves a deposit from bank to bank within seconds. The app holds no money, and the customer pays no fee.' },
  { say: 'An old farmer draws ₹ 2,000 at the small machine of an agent, with an Aadhaar number and a fingerprint.', name: 'AePS', why: 'It works without a phone and without a card, as long as Aadhaar is linked with the account.' },
  { say: 'A toll gate opens after reading a sticker on the windscreen.', name: 'FASTag', why: 'It is the electronic toll collection of the National Payments Corporation of India, with a linked balance.' },
  { say: 'A tourist pays with a card of an Indian card network.', name: 'RuPay', why: 'It is the card network of the National Payments Corporation of India. Banks give out the cards.' },
];
const HOLD: Need[] = [
  { say: 'A student keeps ₹ 3,000 in an app of a firm that is no bank. The firm owes the money and pays no interest.', name: 'A prepaid wallet', why: 'The balance is a debt of the issuer. With few identity checks it may be ₹ 10,000 at most and serves for purchases only.' },
  { say: 'A shopkeeper receives ₹ 400 from phone to phone. No bank account is touched, and the Reserve Bank owes the money.', name: 'The digital rupee', why: 'It is legal tender in digital form and passes like a note. It is still in its pilot stage.' },
  { say: 'A trader’s money earns interest every day and is insured up to a limit if the bank fails.', name: 'A bank deposit', why: 'It is a debt of the bank. UPI, cards and transfers are ways to move it.' },
  { say: 'A guest gets a card of ₹ 2,500, which several shops accept and which cannot be loaded again.', name: 'A gift card', why: 'It is a prepaid instrument for purchases. It cannot be paid out in cash.' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }
const COMPARE: Part[] = [
  {
    ask: '(b) A customer asks: “I have UPI. Why should there be a digital rupee as well?” Answer in four points. (4 marks)',
    title: '(b) UPI and the digital rupee',
    points: ['**What it is.** The digital rupee is money. UPI is a way to move money.', '**Who owes it.** With UPI a deposit moves, which a bank owes. The digital rupee is a debt of the Reserve Bank, like a note.', '**How it is settled.** With UPI two bank accounts are changed. The digital rupee passes from wallet to wallet, without bank accounts.', '**What it can do besides.** It can be programmed for a purpose or a time, and payments without a network are being explored. A savings account pays interest, and the digital rupee does not.'],
    guide: ['Money against a way to move money', 'Who owes: bank or Reserve Bank', 'Settlement in accounts or from wallet to wallet', 'Purpose, use without network, no interest'],
  },
  {
    ask: '(b) A teacher asks: “Is the digital rupee not just another crypto coin?” Answer in four points. (4 marks)',
    title: '(b) Digital rupee and crypto coin',
    points: ['**Issuer.** The Reserve Bank issues the digital rupee and owes it. Behind most crypto coins stands nobody who owes anything.', '**Law.** The digital rupee is legal tender. A crypto coin is not.', '**Worth.** One digital rupee is always one rupee. The price of a coin is made in the market and can halve in weeks.', '**Purpose.** The digital rupee is made for paying, beside notes. Coins are mostly held in the hope of a higher price.'],
    guide: ['Issuer who owes against no debtor', 'Legal tender or not', 'Fixed worth against a market price', 'Paying against hoping for a gain'],
  },
  {
    ask: '(b) A saver asks why the digital rupee pays no interest, and what would happen if it did. Answer in four points. (4 marks)',
    title: '(b) Why no interest?',
    points: ['**It stands beside cash.** A note pays no interest either. The digital rupee is meant for paying and not for saving.', '**Deposits would leave the banks.** Savers would prefer money that the central bank owes and that pays interest too.', '**Credit would become scarce.** Banks lend from deposits. With fewer deposits, loans become dearer.', '**Runs would be faster.** In a crisis everybody could move money to the central bank by phone within minutes. Without interest and with limits this is less tempting.'],
    guide: ['Like a note: for paying', 'Deposits move out of the banks', 'Less and dearer credit', 'Faster runs in a crisis'],
  },
];
const BANKS = ['Prabhat Bank', 'Samriddhi Bank', 'Uday Cooperative Bank', 'Tulsi Bank', 'Anand Gramin Bank'] as const;

function build(rng: Rng): DeskSheet {
  const bank = rng.pick(BANKS);
  const needs = rng.shuffle([rng.pick(SEND), rng.pick(COUNTER), rng.pick(HOLD)]);
  const second = rng.pick(COMPARE);
  return {
    prompt: { text: `${bank} trains its staff for the questions of customers. The trainer describes three situations:\n${needs.map((c) => `- ${c.say}`).join('\n')}\n\n(a) Name the payment system or the kind of money in each situation and explain why. (3 marks)\n${second.ask}` },
    conventions: ['Go by the state of December 2026.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Three situations**', ...needs.map((c, i) => `${i + 1}. **${c.name}.** ${c.why}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...needs.map((c, i) => step(1, `Part (a), situation ${i + 1}: ${c.name}, with the reason`)), ...second.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Keep money apart from the ways to move it. UPI is no money.',
      'Ask in each case who owes the money to the holder.',
      'A name without a reason answers only half of part (a).',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const all = [SEND, COUNTER, HOLD];
  const asked = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const fits = asked.every((t, i) => { const c = all.flat().find((x) => x.say === t); return c !== undefined && points[i] === `${i + 1}. **${c.name}.** ${c.why}`; });
  return fits && asked.length === 3 && points.length === 7 && s.guide.length === 7 && s.checkpoints.length === 0 && all.every((g) => g.filter((c) => asked.includes(c.say)).length === 1);
}

export const moneyUnit = unitsFor('R21')(3, 'Case: which system, which money?', 'Three situations with their payment system or kind of money, then the digital rupee against UPI or a crypto coin, or the question of interest', { build, verify });
