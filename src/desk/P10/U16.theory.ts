/** U16.d1 to U16.d3: confirmations under SA 505 with cases; debtors and bank put right in figures; and provisions, unrecorded liabilities and equity with cases. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inr } from './kit';
import { low, point, sheet, theoryUnit, type Point } from './U01.kit';

interface Case { text: string; heading: string; why: string }
const asPoint = (c: Case): Point => point(c.heading, `${c.why}.`, `${low(c.heading)}, since ${c.why}`);
const decided = (s: DeskSheet, part: number, all: readonly Case[], many: number): boolean => {
  const asked = all.filter((c) => s.prompt.text.includes(c.text));
  return asked.length === many && asked.every((c) => (s.answer[part]?.text ?? '').includes(`**${c.heading}**: ${c.why}.`));
};

// ---------------------------------------------------------------- d1

const OPENINGS: readonly { ask: string; title: string; points: readonly Point[] }[] = [
  { ask: 'How does the auditor keep control over confirmation requests? State three points.', title: 'Control', points: [point('Choice', 'the auditor picks the balances to be confirmed, not the client.', 'the auditor picks the balances'), point('Posting', 'the auditor posts the requests, or sends them in a safe electronic way.', 'the auditor sends the requests'), point('Replies', 'they come straight to the auditor and are checked for their source.', 'replies come directly to the auditor')] },
  { ask: 'When can negative confirmation requests be enough under SA 505? State three conditions.', title: 'Negative requests', points: [point('Low risk', 'the risk of misstatement is low, and the controls have been tested and work.', 'low risk and working controls'), point('Many small balances', 'a large number of small and similar balances is concerned.'), point('Few differences', 'hardly any differences are expected, and nothing suggests that customers would ignore the letter.', 'few differences expected, letters will be read')] },
];
const REPLIES: readonly Case[] = [
  { text: 'A customer does not answer a positive request, nor a reminder.', heading: 'Use other tests', why: 'silence proves nothing here; receipts in April and dispatch notes can prove the debt' },
  { text: 'A customer writes that ₹ 80,000 was paid by cheque on 31 March. The client received it on 2 April.', heading: 'No correction', why: 'the cheque was on its way and is a receipt of April' },
  { text: 'A customer writes that goods of ₹ 50,000 were returned in January. The client has no entry of it.', heading: 'Test it and correct the books', why: 'if the goods came back, a credit note is missing, and debtors and sales are too high' },
  { text: 'A customer confirms the balance in full, but was declared insolvent in April.', heading: 'Ask for an allowance', why: 'the reply proves that the debt exists, but not that it will be paid' },
  { text: 'The client asks the auditor not to write to one customer because of a court case.', heading: 'Ask for evidence of the case', why: 'if the reason is sound, other tests are made; if not, those charged with governance are informed and the opinion is considered' },
  { text: 'A reply comes from a private e-mail address with the name of the customer’s firm.', heading: 'Check the source', why: 'anyone could have written it; a call to the firm at a known number can settle the doubt' },
  { text: 'The client’s cashier offers to collect the replies and to bring them to the auditor.', heading: 'Decline the offer', why: 'replies have to come directly, as they could be held back or changed' },
];
const ENDINGS: readonly { ask: string; title: string; point: Point }[] = [
  { ask: 'Which assertion does a confirmation prove best, and which does it leave open?', title: 'What it proves', point: point('Existence, not value', 'the reply shows that the debt is there. Whether it will be paid needs other tests.', 'proves existence, leaves valuation open') },
  { ask: 'Name one test that proves the value of a debt.', title: 'Value', point: point('Receipts after the year end', 'money that has come in needs no allowance. Also accepted: a review of the ageing list, or of the customer’s accounts.', 'receipts after the year end') },
];

function buildConfirm(rng: Rng): DeskSheet {
  const first = rng.pick(OPENINGS);
  const cases = rng.shuffle(REPLIES).slice(0, 3);
  const end = rng.pick(ENDINGS);
  return sheet({
    parts: [
      { ask: first.ask, title: first.title, points: first.points },
      { ask: 'What does the auditor do in these cases? Give the reason.', items: cases.map((c) => c.text), title: 'The cases', points: cases.map(asPoint) },
      { ask: end.ask, title: end.title, points: [end.point] },
    ],
    watch: [
      'The strength of a reply comes from its independence. Say who could have touched it.',
      'Goods and cheques on their way explain a difference without any error.',
      'Never take silence on a positive request for a yes.',
    ],
  });
}

// ---------------------------------------------------------------- d2

const NAMES = ['Nandini Pipes Ltd.', 'Tapti Paints Ltd.', 'Saraswat Bikes Ltd.', 'Vindhya Lamps Ltd.'] as const;
const digits = (t: string | undefined): number => Number((t ?? '').replace(/\D/g, ''));

function buildRight(rng: Rng): DeskSheet {
  const k = 1_000;
  const debtors = rng.int(120, 240) * 10 * k;
  const [twice, goods] = [rng.int(15, 60) * k, rng.int(61, 110) * k];
  const right = debtors - twice;
  const lost = rng.int(40, 120) * k;
  const rate = rng.pick([2, 5]);
  const general = ((right - lost) * rate) / 100;
  const have = Math.floor(general / k) * k - rng.int(2, 8) * k;
  const need = lost + general;
  const [bank, sent, paidIn, drawer] = [rng.int(300, 700) * k, rng.int(40, 90) * k, rng.int(91, 160) * k, rng.int(20, 39) * k];
  const balance = bank + paidIn - sent;
  return sheet({
    story: `The draft accounts of ${rng.pick(NAMES)} for the year ended 31 March 2026 show trade receivables of ${inr(debtors)} and an allowance for doubtful debts of ${inr(have)}. The auditor finds:\n- An invoice of ${inr(twice)} was entered twice.\n- Goods of ${inr(goods)} were handed to the carrier on 30 March, invoiced on that day, and reached the customer on 3 April. By the contract they belong to the customer from the carrier on.\n- A customer who owes ${inr(lost)} went bankrupt in March and will pay nothing. For all other debts an allowance of ${rate}% is right.\n- The bank confirms a balance of ${inr(bank)}. Cheques of ${inr(sent)}, sent to suppliers in March, were paid by the bank in April. Cheques of ${inr(paidIn)}, paid in on 31 March, were credited on 1 April. Cheques of ${inr(drawer)} to suppliers were entered on 31 March, but posted in May.`,
    parts: [
      { ask: 'At what amount should the trade receivables stand before the allowance? Deal with both invoices.', title: 'Trade receivables', points: [point('Entered twice', `${inr(debtors)} − ${inr(twice)} = ${inr(right)}.`, `take off ${inr(twice)}: ${inr(right)}`), point('Goods on their way', `the sale of ${inr(goods)} stays in March, as the goods belonged to the customer from 30 March on.`, 'goods on their way: no correction')] },
      { ask: 'By how much must the allowance be raised?', title: 'The allowance', points: [point('Needed', `${inr(lost)} + ${rate}% of (${inr(right)} − ${inr(lost)}) = ${inr(lost)} + ${inr(general)} = ${inr(need)}.`, `allowance needed: ${inr(need)}`), point('To be added', `${inr(need)} − ${inr(have)} = ${inr(need - have)}.`, `to be added: ${inr(need - have)}`)] },
      { ask: 'Which bank balance is right? Explain the cheques that were posted in May.', title: 'The bank balance', points: [point('Balance', `${inr(bank)} + ${inr(paidIn)} − ${inr(sent)} = ${inr(balance)}.`, `bank balance ${inr(balance)}`), point('Posted in May', `the cheques of ${inr(drawer)} were no payments in March. The entries are reversed, so that bank and creditors both rise.`, 'cheques posted in May: no payment in March, bank and creditors rise')] },
      { ask: 'By how much does the profit before tax fall in all?', title: 'The profit', points: [point('Effect', `${inr(twice)} + ${inr(need - have)} = ${inr(twice + need - have)}. The cheques do not touch the profit.`, `profit falls by ${inr(twice + need - have)}`)] },
    ],
    conventions: ['Ignore tax and GST.'],
    watch: [
      'Correct the debtors first. The allowance is worked out on the right amount.',
      'Take the lost debt out before you apply the general rate.',
      'A cheque is a payment only when it has been handed over.',
    ],
  });
}
function checkRight(s: DeskSheet): boolean {
  const [debtors, have, twice, , lost, bank, sent, paidIn] = [...s.prompt.text.matchAll(/₹ [\d,]+/g)].map((m) => digits(m[0])) as [number, number, number, number, number, number, number, number];
  const rate = digits(/allowance of (\d+)% is right/.exec(s.prompt.text)?.[1]);
  const need = lost + ((debtors - twice - lost) * rate) / 100;
  const part = (i: number) => s.answer[i]?.text ?? '';
  return part(0).includes(`= ${inr(debtors - twice)}.`) && part(1).includes(`= ${inr(need - have)}.`) && part(2).includes(`= ${inr(bank + paidIn - sent)}.`) && part(3).includes(`= ${inr(twice + need - have)}.`);
}

// ---------------------------------------------------------------- d3

const CLAIMS: readonly Case[] = [
  { text: 'Goods were sold with a guarantee of one year. Repairs usually cost 2% of sales.', heading: 'Make a provision', why: 'the obligation comes from past sales, a payment is probable, and it can be estimated' },
  { text: 'A customer claims ₹ 12 lakh. The lawyer expects to win, but calls a loss possible.', heading: 'Disclose in the notes', why: 'a payment is possible, but not probable, so it is a contingent liability' },
  { text: 'The board plans to repaint the factory next year. Nothing has been ordered.', heading: 'Neither', why: 'a plan is no obligation, and the board can change it' },
  { text: 'A worker was injured in January. The lawyer expects a payment of about ₹ 6 lakh.', heading: 'Make a provision', why: 'the accident has happened, a payment is probable, and there is an estimate' },
  { text: 'The company has guaranteed a bank loan of its subsidiary, which pays in time.', heading: 'Disclose in the notes', why: 'the company may have to pay, but this is not probable' },
  { text: 'Losses are expected in the next year because of a new competitor.', heading: 'Neither', why: 'future losses do not come from an obligation of the past' },
  { text: 'A stranger claims ₹ 2 crore. The lawyer calls the claim hopeless.', heading: 'Neither', why: 'the possibility of a payment is remote' },
];
const FIND: readonly Point[] = [
  point('Later payments', 'look through payments of April and May and ask to which period each belongs.', 'payments after the year end'),
  point('Goods notes', 'compare goods received notes up to 31 March that have no invoice with the accrued purchases.', 'goods received without an invoice'),
];
const EQUITY: readonly { ask: string; title: string; points: readonly Point[] }[] = [
  { ask: 'What does the auditor check when a company has issued new shares? State two points.', title: 'New shares', points: [point('Power and decision', 'the articles, the authorised capital and the resolutions allow the issue.', 'articles, authorised capital, resolutions'), point('Money and record', 'the money is in the bank and agrees with the return of allotment. Shares given for assets need a contract and a valuation.', 'money in the bank and return of allotment')] },
  { ask: 'What does the auditor check in a new bank loan? State two points.', title: 'A new loan', points: [point('Approval and agreement', 'the board has approved the loan, and the company itself is the borrower named in the agreement.', 'board approval and agreement'), point('Balance, terms and security', 'the lender confirms them in writing. The part due within twelve months is shown as current, and the security is disclosed.', 'letter of the lender; current part; security disclosed')] },
  { ask: 'What does the auditor check when a dividend has been declared? State two points.', title: 'Dividend', points: [point('Source', 'it comes from profits after depreciation, or from free reserves within the limits of the rules.', 'profits after depreciation, or free reserves within the rules'), point('Payment', 'the amount went to a separate account within five days, was paid within thirty days, and the unpaid rest went to the unpaid dividend account.', 'separate account, payment in time, unpaid dividend account')] },
];

function buildOwed(rng: Rng): DeskSheet {
  const cases = rng.shuffle(CLAIMS).slice(0, 3);
  const last = rng.pick(EQUITY);
  return sheet({
    parts: [
      { ask: 'Provision, disclosure or neither? Decide under AS 29 and give the reason.', items: cases.map((c) => c.text), title: 'The cases', points: cases.map(asPoint) },
      { ask: 'How does an auditor search for liabilities that are not in the books? State two tests.', title: 'Missing liabilities', points: FIND, after: 'Also accepted: statements of suppliers, minutes of the board, legal fees, letters from banks and lawyers.' },
      { ask: last.ask, title: last.title, points: last.points },
    ],
    watch: [
      'Three questions for AS 29: is there an obligation from the past, is a payment probable, can it be estimated?',
      'A missing item cannot be found in the list from which it is missing.',
      'For equity name the power, the decision and the money.',
    ],
  });
}

export const confirmUnit = theoryUnit('U16', 1, 'Theory: confirmations from customers', 'Control or conditions under SA 505, three replies to deal with, and what a reply proves', buildConfirm, (s) => decided(s, 1, REPLIES, 3));
export const rightUnit = theoryUnit('U16', 2, 'Debtors and bank put right', 'Correct the receivables, the allowance and the bank balance, and find the effect on the profit', buildRight, checkRight);
export const owedUnit = theoryUnit('U16', 3, 'Theory: provisions, missing liabilities, equity', 'Three cases under AS 29, the search for missing liabilities, and the audit of shares, a loan or dividend', buildOwed, (s) => decided(s, 0, CLAIMS, 3));
