/** R13.d1, whole question: the day of a dealer. Both positions from a list of deals, the deals that lead to the targets, their rupees, and the risk of a night. */
import { closingPositions, squaring, type Move } from '@/engine/markets/quotations';
import { LINES } from '@/generators/R/R13.books';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { USD, agrees, amount, cellNumber, drawQuote, fc, foreign, grab, inRupees, inr, near, patient, pickBank, plain, quotesOf, r2, r4, signed, step, unitsFor, type Quote } from './R13.kit';

const REASON: Record<string, string> = {
  'Received by wire for exporters': 'bought today, and the dollars are there',
  'Sent by wire for importers': 'sold today, and the dollars have left',
  'Export bills bought, not yet collected': 'bought today, money comes later',
  'Bought forward from exporters': 'bought today, money comes later',
  'Sold forward to importers': 'sold today, money leaves later',
  'Drafts sold, not yet presented abroad': 'sold today, paid abroad later',
  'Drafts of last week, paid abroad today': 'counted when it was sold',
  'Export bills of last month, collected today': 'counted when it was bought',
  'Old forward purchases, dollars received today': 'counted when the contract was made',
  'Old forward sales, dollars delivered today': 'counted when the contract was made',
  'Forward purchases from exporters, cancelled today': 'a purchase falls away, no money moves',
  'Moved from the nostro account to a deposit': 'no currency is bought or sold',
};
const state = (x: number) => (x > 0 ? `overbought by ${fc(USD, x)}` : `oversold by ${fc(USD, -x)}`);
const verb = (x: number) => (x > 0 ? 'Buy' : 'Sell');
/** The other bank sells at its ask and buys at its bid. */
const rupees = (x: number, q: Quote) => near(Math.abs(x) * (x > 0 ? q.ask : q.bid));

function build(rng: Rng): DeskSheet | null {
  const bank = pickBank(rng);
  const lines = rng.shuffle([...LINES]).slice(0, 7);
  if (lines.filter((l) => l[1] !== 0 && l[2] !== 0).length < 1 || lines.filter((l) => l[1] === 0).length < 2 || lines.filter((l) => l[2] === 0).length < 2) return null;
  const moves: Move[] = lines.map((l) => ({ amount: rng.int(4, 38) * 10_000, position: l[1], cash: l[2] }));
  const open = { position: rng.pick([-1, 1]) * rng.int(3, 25) * 10_000, cash: rng.int(12, 60) * 10_000 };
  const end = closingPositions(open, moves);
  const want = { position: rng.pick([0, 0, 2, 3, 4, 5]) * 10_000, cash: rng.int(8, 25) * 10_000 };
  const { today, forward } = squaring(end, want);
  if (Math.min(Math.abs(end.position), Math.abs(today), Math.abs(forward)) < 40_000 || end.cash < 20_000 || new Set([Math.abs(end.position), end.cash, Math.abs(today), Math.abs(forward)]).size < 4) return null;
  if (new Set(moves.map((m) => m.amount)).size < 7 || Math.max(Math.abs(end.position), Math.abs(forward)) > 12_00_000) return null;
  const now = drawQuote(rng, USD, [0.02, 0.04]);
  const later: Quote = { bid: near((now.bid + rng.int(8, 16) * 0.025) * 400) / 400, ask: 0 };
  later.ask = near((later.bid + (now.ask - now.bid) + 0.0125) * 400) / 400;
  const move = rng.pick([0.4, 0.5, 0.6, 0.75, 0.8]);
  const loss = near(Math.abs(end.position) * move);
  const paid = rupees(today, now);
  const fixed = rupees(forward, later);
  const long = end.position > 0;
  return {
    prompt: {
      text: `${bank} in Mumbai starts the day **${state(open.position)}**. Its nostro account in New York shows a credit balance of **${fc(USD, open.cash)}**. These deals of the day are on the list.\n\n(a) Work out the exchange position and the balance of the nostro account in the evening. Say for each line why it counts or does not count.\n(b) The rules of the bank ask for a credit balance of ${fc(USD, want.cash)} in New York and ${want.position === 0 ? 'a square exchange position' : `an exchange position that is overbought by ${fc(USD, want.position)}`}. Which two deals with other banks lead to both targets, and in which order do you think about them?\n(c) Another bank quotes, for value today, ${inRupees(USD, now)}, and for delivery in one month, ${inRupees(USD, later)}. How many rupees are exchanged in the deal for value today, and how many are fixed for the forward deal?\n(d) Suppose the dealer goes home after (a) without any deal. By how much does the worth of the exchange position change if the dollar is ${inr(1).replace('1', r2(move))} dearer the next morning? Is it a gain or a loss?\n(e) “We have dollars in New York, so a fall of the dollar must hurt us.” Is this right for the evening of (a)?`,
      tables: [{ caption: 'Deals of the day', head: ['Deal', 'US $'], rows: lines.map((l, i) => [l[0], plain((moves[i] as Move).amount)]) }],
    },
    conventions: ['The quotations give the rupees for one US dollar. Bid and ask are the rates of the other bank.', 'A deal for value today changes both positions, a forward deal the exchange position only. Leave out interest and charges.'],
    checkpoints: [
      foreign('position', 'Exchange position in the evening, size only', 'US $', Math.abs(end.position), 'Take every line that fixes a rate today. Leave out the lines whose rate was fixed long ago.'),
      foreign('cash', 'Balance of the nostro account in the evening', 'US $', end.cash, 'Take every line that moves money in New York today.'),
      foreign('today', 'Deal for value today, size only', 'US $', Math.abs(today), 'What is missing or too much in the account?', (o) => Math.abs(want.cash - (o.cash ?? 0))),
      foreign('forward', 'Forward deal, size only', 'US $', Math.abs(forward), 'Begin with the exchange position after the deal for value today.', (o) => Math.abs(want.position - Math.sign(end.position) * (o.position ?? 0) - Math.sign(today) * (o.today ?? 0))),
      amount('paid', 'Rupees exchanged in the deal for value today', paid, 'If you buy, the other bank sells.', (o) => near((o.today ?? 0) * (today > 0 ? now.ask : now.bid)), 0.00001),
      amount('loss', 'Change of the worth overnight', loss, 'Only the exchange position counts here.', (o) => near((o.position ?? 0) * move)),
    ],
    answer: [
      {
        text: `**(a) Two positions**`,
        tables: [{
          head: ['Line', 'Exchange position', 'Nostro account', 'Why'],
          rows: [
            ['Opening', signed(open.position), signed(open.cash), 'from yesterday'],
            ...lines.map((l, i) => { const m = moves[i] as Move; return [l[0], m.position === 0 ? '—' : signed(m.position * m.amount), m.cash === 0 ? '—' : signed(m.cash * m.amount), REASON[l[0]] as string]; }),
            ['**Evening**', `**${signed(end.position)}**`, `**${signed(end.cash)}**`, ''],
          ],
        }],
      },
      { text: `The bank is **${state(end.position)}** and has **${fc(USD, end.cash)}** in New York. A line counts in the exchange position when its rate is fixed, and in the account when money moves.` },
      { text: `**(b) Two deals**\n- **First the account.** It needs ${fc(USD, want.cash)} and has ${fc(USD, end.cash)}: **${verb(today).toLowerCase()} ${fc(USD, Math.abs(today))} for value today**. Now the exchange position is ${signed(end.position + today)}.\n- **Then the risk.** From ${signed(end.position + today)} to ${signed(want.position)}: **${verb(forward).toLowerCase()} ${fc(USD, Math.abs(forward))} forward**.\nThe order follows from what a deal can do. Only value today reaches the account. A forward deal then repairs the exchange position and leaves the account alone.` },
      { text: `**(c) Rupees**\n${bank} ${today > 0 ? 'buys, so the other bank sells at its ask' : 'sells, so the other bank buys at its bid'}: ${plain(Math.abs(today))} × ${r4(today > 0 ? now.ask : now.bid)} = **${inr(paid)}** ${today > 0 ? 'paid' : 'received'} today.\nForward it ${forward > 0 ? 'buys at the ask' : 'sells at the bid'}: ${plain(Math.abs(forward))} × ${r4(forward > 0 ? later.ask : later.bid)} = **${inr(fixed)}**, to be ${forward > 0 ? 'paid' : 'received'} in one month.` },
      { text: `**(d) The risk of a night**\n${plain(Math.abs(end.position))} × ${r2(move)} = **${inr(loss)}**. The bank is ${long ? 'overbought. It owns or will get more dollars than it owes, so this is a **gain**. A fall of the dollar by the same amount would cost as much.' : 'oversold. It owes more dollars than it owns or will get, so this is a **loss**. A fall of the dollar would bring as much.'}` },
      { text: `**(e) The remark**\n${long ? 'The conclusion is right, but the reason is not. The bank is overbought, so a fall does hurt. Yet this follows from the exchange position, and not from the balance in New York.' : 'No. The bank is oversold, so a fall of the dollar **helps** it, although there is a credit balance in New York.'} The balance only shows what can be paid out abroad. Dollars in the account may have been sold already for a later date.` },
    ],
    guide: [
      step(1, `Exchange position: ${state(end.position)}, with the right lines left out`),
      step(1, `Nostro account: ${fc(USD, end.cash)}`),
      step(0.5, 'Reasons line by line: rate fixed today, or money moved today'),
      step(1, `Deal for value today: ${verb(today).toLowerCase()} ${fc(USD, Math.abs(today))}`),
      step(1, `Forward deal: ${verb(forward).toLowerCase()} ${fc(USD, Math.abs(forward))}, after the first deal is counted in`),
      step(1, `Right side of both quotations: ${inr(paid)} today and ${inr(fixed)} forward`),
      step(1, `${long ? 'Gain' : 'Loss'} of ${inr(loss)} overnight, with the direction explained`),
      step(0.5, 'Remark judged by the exchange position, and not by the balance'),
    ],
    watch: [
      'An old contract that is settled today moves money, but no rate is fixed today.',
      'The deal for value today changes the exchange position too. Work out the forward deal after it.',
      'Here the bank is a customer of the other bank: it buys at the ask and sells at the bid.',
    ],
  };
}

const EFFECT = new Map(LINES.map((l) => [l[0], l]));
function verify(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const add = (k: 1 | 2) => rows.reduce((t, r) => t + (EFFECT.get(r[0] ?? '')?.[k] ?? 0) * cellNumber(r[1]), 0);
  const t = s.prompt.text;
  const position = (/day \*\*overbought/.test(t) ? 1 : -1) * grab(s, /day \*\*\w+ by US \$ ([\d,]+\d)/) + add(1);
  const cash = grab(s, /credit balance of \*\*US \$ ([\d,]+\d)/) + add(2);
  const today = grab(s, /ask for a credit balance of US \$ ([\d,]+\d)/) - cash;
  const forward = (/a square exchange/.test(t) ? 0 : grab(s, /is overbought by US \$ ([\d,]+\d)/)) - position - today;
  const q = quotesOf(s)[0] as Quote;
  return (s.answer[2]?.text ?? '').includes(`${verb(forward).toLowerCase()} ${fc(USD, Math.abs(forward))} forward`)
    && agrees(s, { position: Math.abs(position), cash, today: Math.abs(today), forward: Math.abs(forward), paid: rupees(today, q), loss: near(Math.abs(position) * grab(s, /dollar is ₹ ([\d.]+\d) dearer/)) });
}

export const dayUnit = wholeQuestion(unitsFor('R13')(1, 'The day of a dealer', 'Exchange position and nostro balance from a list of deals, the two deals that lead to the targets, their rupees, and the risk of a night', { build: patient(build, 3000), verify }));
