/** R13 figure templates on days of delivery (c2) and on the positions of a bank (c8). */
import { closingPositions, dayResult, openDayAfter, squaring, type Move } from '@/engine/markets/quotations';
import { table } from '@/content/rich';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import type { Rng } from '../rng';
import type { OptionFormat } from '../shared/objective';
import { EUR, GBP, RUPEES, USD, at, computedTextTemplate, err, evenly, fc, figureTemplate, grab, inr, keyed, patiently, pickBank, pickTrader, plain, r4, rowsOf, rs4, twoMarks, type Ccy } from './R13.shared';

// ---------------------------------------------------------------- c2: days of delivery

const DAY = 86_400_000;
const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
export const dayText = (t: number): string => { const d = new Date(t); return `${WEEK[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTH[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const readDay = (s: string): number => { const m = /(\d+) (\w+) (\d{4})/.exec(s) as RegExpExecArray; return Date.UTC(Number(m[3]), MONTH.indexOf(m[2] as 'January'), Number(m[1])); };
const isWeekend = (t: number) => [0, 6].includes(new Date(t).getUTCDay());
const DAYS_RULE = 'Saturdays and Sundays are closed in both places. Only days on which banks work in both places count.';

const KINDS = [['cash (value today)', 0], ['tom', 1], ['spot', 2]] as const;
const delivery = computedTextTemplate({
  id: 'R13.day-of-delivery',
  conceptId: 'c2',
  difficulty: 'easy',
  build: patiently((rng) => {
    const deal = Date.UTC(2026, 3, 1) + rng.int(0, 480) * DAY;
    const [name, n] = rng.pick([KINDS[1], KINDS[2], KINDS[2]] as const);
    if (isWeekend(deal)) return null;
    const right = openDayAfter(deal, n);
    if (rng.bool(0.7) && right === deal + n * DAY) return null;
    const wrong = [...new Set([deal + n * DAY, openDayAfter(deal, n + 1), openDayAfter(deal, n === 1 ? 2 : 1), deal, openDayAfter(deal, 4)])].filter((d) => d !== right);
    const [k, a, b] = wrong as [number, number, number];
    const rule = `${n === 1 ? 'Tom is one working day' : 'Spot is two working days'} after the deal.`;
    const kind = (d: number) => (d === deal ? 'cash' : d === openDayAfter(deal, 1) ? 'tom' : d === openDayAfter(deal, 2) ? 'spot' : null);
    const other = (d: number) => (kind(d) === null ? err(dayText(d), 'Counted too many working days.', rule) : err(dayText(d), `Took ${kind(d)} delivery.`, `The deal is for ${name} delivery. ${rule}`));
    return {
      text: `${pickBank(rng)} in Mumbai buys US dollars from a bank in New York on ${dayText(deal)}, for ${name} delivery. No holiday falls into these weeks. On which day are the currencies exchanged?`,
      conventions: [DAYS_RULE],
      hints: ['Cash is the day of the deal, tom the next working day, spot the second working day.'],
      working: [{ title: 'Count', text: `${n === 1 ? 'The first working day' : 'The second working day'} after ${dayText(deal)} is ${dayText(right)}.` }],
      explanation: `${n === 1 ? 'Tom' : 'Spot'} delivery is on ${dayText(right)}. The rate is fixed on the day of the deal, whatever happens to it until then.`,
      correct: dayText(right),
      errors: [
        err(dayText(k), k === deal + n * DAY ? 'Counted calendar days.' : 'Counted one day too many.', k === deal + n * DAY ? 'Banks do not settle on Saturdays and Sundays.' : `${n === 1 ? 'Tom is one working day' : 'Spot is two working days'} after the deal.`, true),
        other(a),
        other(b),
      ],
    };
  }, 40),
  check(q) {
    const deal = readDay((/ on (\w+, \d+ \w+ \d{4}), for/.exec(q.prompt.text) as RegExpExecArray)[1] as string);
    let [d, left] = [deal, /for tom/.test(q.prompt.text) ? 1 : 2];
    while (left > 0) { d += DAY; if (!isWeekend(d)) left -= 1; }
    return dayText(d);
  },
});

const holiday = computedTextTemplate({
  id: 'R13.delivery-with-a-holiday',
  conceptId: 'c2',
  difficulty: 'complex',
  build: patiently((rng) => {
    const deal = Date.UTC(2026, 3, 1) + rng.int(0, 480) * DAY;
    if (isWeekend(deal)) return null;
    const plainSpot = openDayAfter(deal, 2);
    const here = rng.bool();
    const shut = rng.pick([openDayAfter(deal, 1), plainSpot]);
    const second = rng.bool(0.4) ? openDayAfter(plainSpot, 1) : null;
    const closed = second === null ? [shut] : [shut, second];
    const right = openDayAfter(deal, 2, closed);
    const oneOnly = openDayAfter(deal, 2, [shut]);
    const wrong = [...new Set([plainSpot, oneOnly, openDayAfter(right, 1), deal + 2 * DAY, openDayAfter(deal, 1), openDayAfter(right, 2)])].filter((d) => d !== right && !closed.includes(d) && (d === deal + 2 * DAY || !isWeekend(d)));
    // The day without any regard to the holidays is the commonest slip, even if it is one of them.
    const key = plainSpot;
    const rest = wrong.filter((d) => d !== key);
    const other = here ? 'New York' : 'Mumbai';
    return {
      text: `On ${dayText(deal)}, a firm in Mumbai buys US dollars from its bank for spot delivery. Banks are closed in ${here ? 'Mumbai' : 'New York'} on ${dayText(shut)}${second === null ? '' : ` and in ${other} on ${dayText(second)}`}. When will the dollars be delivered in New York?`,
      conventions: [DAYS_RULE],
      hints: ['Strike out the weekend and every day on which one of the two places is closed. Then count to two.'],
      working: [
        { title: 'Closed days', text: `${closed.map(dayText).join(', ')}, and every weekend` },
        { title: 'Count', text: `First common working day: ${dayText(openDayAfter(deal, 1, closed))}. Second: ${dayText(right)}` },
      ],
      explanation: `Delivery needs both places, as rupees are paid in Mumbai and dollars in New York. A holiday in one of them moves the day.`,
      correct: dayText(right),
      errors: [
        err(dayText(key), 'Left the holidays out.', `Banks in one of the two places are closed on ${dayText(shut)}.`, true),
        ...rest.map((d) => err(dayText(d), d === oneOnly ? 'Minded the first holiday only.' : d === deal + 2 * DAY ? 'Counted calendar days.' : 'Miscounted the common working days.', d === oneOnly ? 'The other place has a holiday too.' : 'Count to the second day on which both places are open.')),
      ],
    };
  }, 40),
  check(q) {
    const days = [...q.prompt.text.matchAll(/\w+day, \d+ \w+ \d{4}/g)].map((m) => readDay(m[0]));
    const [deal, ...shut] = days as [number, ...number[]];
    let [d, left] = [deal, 2];
    while (left > 0) { d += DAY; if (!isWeekend(d) && !shut.includes(d)) left -= 1; }
    return dayText(d);
  },
});

const earlier = figureTemplate({
  id: 'R13.rate-for-value-today',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build: patiently((rng) => {
    const [t, c] = [pickTrader(rng), rng.pick([USD, EUR, GBP])];
    const spot = rng.int(c.mid[0] * 20, c.mid[1] * 20) / 20;
    const [ct, ts] = [rng.int(4, 30) / 400, rng.int(4, 30) / 400];
    const n = rng.int(60, 480) * 1000;
    const answer = n * (ct + ts);
    if (ct === ts || Math.abs(ct - ts) < 0.0149) return null;
    return {
      text: `${t.firm} will receive ${fc(c, n)} today and needs the rupees at once. The bank’s buying rate for spot delivery is ${rs4(spot)} for one ${c.one}. The ${c.one} is at a premium. The gap from cash to tom is ${rs4(ct)}, and the gap from tom to spot is ${rs4(ts)}. How many rupees less does the firm get because it does not wait for spot delivery?`,
      conventions: [`All rates give the rupees for one ${c.one}. Leave out the interest that the firm saves.`],
      hints: ['At a premium, a later day has a higher rate. So the rate for today is lower than the spot rate.', 'From spot back to today, two gaps are passed.'],
      working: [
        { title: 'Rate for value today', text: `${r4(spot)} − ${r4(ts)} − ${r4(ct)} = ${r4(spot - ct - ts)}` },
        { title: 'Less than at spot', text: `${plain(n)} × ${r4(ct + ts)} = ${inr(answer)}` },
      ],
      explanation: `The market quotes spot. For delivery today both gaps are taken off, as the ${c.one} is at a premium. Were it at a discount, they would be added.`,
      answer,
      errors: keyed(rng, [
        err(n * ts, 'Took off the gap from tom to spot only.', 'This leads to the rate for tom.'),
        err(n * ct, 'Took off the gap from cash to tom only.', 'The way from spot to today passes both gaps.'),
        err(n * Math.abs(ts - ct), 'Set one gap off against the other.', 'Both point in the same direction.'),
        err((n * (ct + ts)) / 2, 'Took the average of both gaps.', 'The two gaps follow each other.'),
        err(n * (2 * ct + ts), 'Counted one gap twice.', 'From spot to tom, and from tom to today: two gaps.'),
      ], 2),
    };
  }),
  check: (q) => roundTo(grab(q, /receive \D+([\d,]+\d) today/) * (grab(q, /cash to tom is ₹ ([\d.]+\d)/) + grab(q, /tom to spot is ₹ ([\d.]+\d)/)), 0),
});

// ---------------------------------------------------------------- c8: the two positions

type Line = readonly [text: string, position: -1 | 0 | 1, cash: -1 | 0 | 1];
export const LINES: readonly Line[] = [
  ['Received by wire for exporters', 1, 1],
  ['Sent by wire for importers', -1, -1],
  ['Export bills bought, not yet collected', 1, 0],
  ['Bought forward from exporters', 1, 0],
  ['Sold forward to importers', -1, 0],
  ['Drafts sold, not yet presented abroad', -1, 0],
  ['Drafts of last week, paid abroad today', 0, -1],
  ['Export bills of last month, collected today', 0, 1],
  ['Old forward purchases, dollars received today', 0, 1],
  ['Old forward sales, dollars delivered today', 0, -1],
  ['Forward purchases from exporters, cancelled today', -1, 0],
  ['Moved from the nostro account to a deposit', 0, -1],
];
/** Deals of earlier days: their rates are in the opening position already. */
const isOld = (text: string): boolean => /last week|last month|^Old forward/.test(text);
export const POSITION_RULE = 'A deal counts in the exchange position on the day on which its rate is fixed, for whatever date. The cash position is the balance of the nostro account, and a draft is debited there when it is paid. The old deals of the list were counted in the exchange position when they were made.';
interface Book { open: { position: number; cash: number }; moves: (Move & { text: string })[] }
function drawBook(rng: Rng, n: number, need: readonly number[]): Book {
  const lines = [...need, ...rng.shuffle([...LINES.keys()].filter((i) => !need.includes(i)))].slice(0, n);
  const unit = 10_000;
  return {
    open: { position: rng.int(-12, 30) * unit, cash: rng.int(20, 60) * unit },
    moves: rng.shuffle(lines).map((i) => { const [text, position, cash] = at(LINES, i); return { text, position, cash, amount: rng.int(3, 40) * unit }; }),
  };
}
const named = (x: number, c: Ccy = USD): string => (x === 0 ? 'square' : `${x > 0 ? 'overbought' : 'oversold'} by ${fc(c, Math.abs(x))}`);
const bookTable = (b: Book) => table(['Deals of the day', 'US $'], b.moves.map((m) => [m.text, plain(m.amount)]));
const dollars: OptionFormat = { dp: 0, text: (n) => `US $ ${plain(n)}`, roundingNote: 'Amounts are in whole dollars.' };
const readLines = (q: { prompt: Parameters<typeof rowsOf>[0]['prompt'] }) => rowsOf(q).map((r) => { const l = LINES.find((x) => x[0] === r[0]) as Line; return { position: l[1], cash: l[2], amount: Number((r[1] as string).replace(/,/g, '')) }; });

const position = computedTextTemplate({
  id: 'R13.exchange-position-at-the-close',
  conceptId: 'c8',
  difficulty: 'medium',
  build: patiently((rng) => {
    const b = drawBook(rng, 5, [rng.pick([2, 3]), rng.pick([6, 7, 8, 9]), rng.pick([4, 5, 10])]);
    const end = closingPositions(b.open, b.moves);
    const all = b.moves.reduce((s, m) => s + (isOld(m.text) ? m.cash : m.position) * m.amount, b.open.position);
    const moved = b.moves.reduce((s, m) => s + m.cash * m.amount, b.open.position);
    const xs = [end.position, all, moved];
    if (xs.some((x) => x === 0) || new Set([...xs, -end.position]).size < 4 || b.open.position === 0) return null;
    return {
      text: `${pickBank(rng)} starts the day ${named(b.open.position)} in dollars. What is its exchange position after these deals?`,
      tables: [bookTable(b)],
      conventions: [POSITION_RULE],
      hints: ['For each line: was a rate fixed today?', 'Leave out the lines whose rate was fixed earlier or that have no rate.'],
      working: [
        { title: 'Counted', text: b.moves.filter((m) => m.position !== 0).map((m) => `${m.text}: ${m.position > 0 ? '+' : '−'}${plain(m.amount)}`).join('; ') },
        { title: 'Not counted', text: b.moves.filter((m) => m.position === 0).map((m) => m.text).join('; ') },
        { title: 'Close', text: named(end.position) },
      ],
      explanation: `The bank is ${named(end.position)}. ${end.position > 0 ? 'It gains if the dollar rises and loses if it falls.' : 'It loses if the dollar rises and gains if it falls.'}`,
      correct: `Position ${named(end.position)}`,
      errors: [
        err(`Position ${named(all)}`, 'Counted the old deals a second time.', 'Their rates were fixed earlier, so they are in the opening position.', true),
        err(`Position ${named(moved)}`, 'Counted only what went through the nostro account.', 'Deals for later dates count as soon as the rate is fixed.'),
        err(`Position ${named(-end.position)}`, 'Mixed up overbought and oversold.', 'More bought than sold is overbought.'),
      ],
    };
  }, 40),
  check(q) {
    const m = /starts the day (overbought|oversold) by US \$ ([\d,]+\d)/.exec(q.prompt.text) as RegExpExecArray;
    const start = (m[1] === 'overbought' ? 1 : -1) * Number((m[2] as string).replace(/,/g, ''));
    return `Position ${named(readLines(q).reduce((s, l) => s + l.position * l.amount, start))}`;
  },
});

const cashEnd = figureTemplate({
  id: 'R13.nostro-balance-at-the-close',
  conceptId: 'c8',
  difficulty: 'medium',
  format: dollars,
  build: patiently((rng) => {
    const b = drawBook(rng, 5, [rng.pick([0, 1]), rng.pick([6, 7, 8, 9]), rng.pick([2, 3, 4, 5])]);
    const end = closingPositions(b.open, b.moves);
    const every = b.moves.reduce((s, m) => s + (m.cash !== 0 ? m.cash : m.position) * m.amount, b.open.cash);
    const today = b.moves.reduce((s, m) => s + (isOld(m.text) ? 0 : m.cash) * m.amount, b.open.cash);
    const signs = b.moves.reduce((s, m) => s + Math.abs(m.cash) * m.amount, b.open.cash);
    if (end.cash < 40_000) return null;
    return {
      text: `The nostro account of ${pickBank(rng)} in New York shows a credit balance of ${fc(USD, b.open.cash)} in the morning. These deals follow. What is the balance in the evening?`,
      tables: [bookTable(b)],
      conventions: [POSITION_RULE],
      hints: ['Which of the lines reach the account today?'],
      working: [
        { title: 'In the account today', text: b.moves.filter((m) => m.cash !== 0).map((m) => `${m.text}: ${m.cash > 0 ? '+' : '−'}${plain(m.amount)}`).join('; ') },
        { title: 'Later or never', text: b.moves.filter((m) => m.cash === 0).map((m) => m.text).join('; ') },
        { title: 'Balance', text: `${fc(USD, b.open.cash)} and these lines: ${fc(USD, end.cash)}` },
      ],
      explanation: 'The account abroad does not know the contracts of the bank. It shows money that has come in or gone out.',
      answer: end.cash,
      errors: keyed(rng, [
        err(every, 'Took all deals into the account at once.', 'Forward deals, uncollected bills and drafts not yet presented do not touch it today.'),
        err(today, 'Left out the old deals that are settled today.', 'Their rates are old, but their money moves today.'),
        err(closingPositions({ position: b.open.cash, cash: 0 }, b.moves).position, 'Worked out the exchange position.', 'The question asks for the account.'),
        err(signs, 'Added what went out.', 'Payments lower the balance.'),
        err(b.open.cash, 'Took the balance to be unchanged.', 'Several lines go through the account today.'),
      ], 2),
    };
  }, 40),
  check: (q) => readLines(q).reduce((s, l) => s + l.cash * l.amount, grab(q, /credit balance of US \$ ([\d,]+\d)/)),
});

const act = (x: number): string => `${x > 0 ? 'buy' : 'sell'} US $ ${plain(Math.abs(x))}`;
const steer = computedTextTemplate({
  id: 'R13.deals-that-reach-both-targets',
  conceptId: 'c8',
  difficulty: 'complex',
  build: patiently((rng) => {
    const u = 10_000;
    const now = { position: rng.pick([-1, 1]) * rng.int(5, 40) * u, cash: rng.int(-10, 40) * u };
    const want = { position: rng.int(0, 6) * u, cash: rng.int(3, 12) * u };
    const s = squaring(now, want);
    const whole = want.position - now.position;
    if (now.cash === 0 || Math.abs(s.today) < 4 * u || Math.abs(s.forward) < 4 * u || whole === 0 || whole === s.today) return null;
    const say = (a: number, b: number) => `For value today ${act(a)}, and ${act(b)} forward`;
    const bal = now.cash > 0 ? `a credit balance of ${fc(USD, now.cash)}` : `an overdraft of ${fc(USD, -now.cash)}`;
    return {
      text: `In the evening, ${pickBank(rng)} is ${named(now.position)}, and its nostro account in New York shows ${bal}. The rules of the bank ask for a credit balance of ${fc(USD, want.cash)} there and ${want.position === 0 ? 'a square exchange position' : `an overbought position of ${fc(USD, want.position)}`}. Which two deals with other banks lead to both targets?`,
      conventions: ['A deal for value today changes both positions, a forward deal changes the exchange position only.'],
      hints: ['Start with the account: only a deal for value today can put it right.', 'This deal changes the exchange position as well. The forward deal does the rest.'],
      working: [
        { title: 'Account', text: `From ${now.cash < 0 ? '−' : ''}${plain(Math.abs(now.cash))} to ${plain(want.cash)}: ${act(s.today)} for value today` },
        { title: 'Exchange position after it', text: named(now.position + s.today) },
        { title: 'Forward', text: `To reach ${want.position === 0 ? 'nil' : plain(want.position)}: ${act(s.forward)}` },
      ],
      explanation: 'The order matters. First the money that must lie in the account, then the risk. A forward deal repairs the exchange position without touching the account.',
      correct: say(s.today, s.forward),
      errors: [
        err(say(s.today, whole), 'Forgot that the first deal changes the exchange position too.', `After it, the bank is ${named(now.position + s.today)}.`, true),
        err(say(-s.today, s.today + whole), 'Took the wrong direction for the account.', `The account has to ${s.today > 0 ? 'gain' : 'lose'} ${fc(USD, Math.abs(s.today))}.`),
        err(say(s.today, -s.forward), 'Took the wrong direction for the forward deal.', `After the first deal, the bank is ${named(now.position + s.today)}.`),
      ],
    };
  }, 60),
  check(q) {
    const t = q.prompt.text;
    const read = (re: RegExp) => Number((re.exec(t)?.[1] ?? '0').replace(/,/g, ''));
    const pos = (/ is overbought/.test(t) ? 1 : -1) * read(/(?:overbought|oversold) by US \$ ([\d,]+\d)/);
    const cash = read(/shows a credit balance of US \$ ([\d,]+\d)/) - read(/overdraft of US \$ ([\d,]+\d)/);
    const today = read(/ask for a credit balance of US \$ ([\d,]+\d)/) - cash;
    return `For value today ${act(today)}, and ${act(read(/overbought position of US \$ ([\d,]+\d)/) - pos - today)} forward`;
  },
});

const result = figureTemplate({
  id: 'R13.result-of-a-day-of-dealing',
  conceptId: 'c8',
  difficulty: 'complex',
  format: RUPEES,
  build: evenly((rng, long) => {
    const c = rng.pick([USD, EUR, GBP]);
    const mid = rng.int(c.mid[0] * 20, c.mid[1] * 20) / 20;
    const [b, s] = [rng.int(20, 60) * 10_000, rng.int(20, 60) * 10_000];
    const [rb, rs] = [mid - rng.int(2, 12) / 40, mid + rng.int(2, 12) / 40];
    const close = mid + rng.int(-24, 24) / 40;
    const answer = roundTo(dayResult(b, rb, s, rs, close), 0);
    const open = b - s;
    const part = roundTo(open > 0 ? open * (close - rb) : -open * (rs - close), 0);
    if (open > 0 !== long || Math.abs(open) < 60_000 || answer < 20_000 || Math.abs(part) < 2_000) return null;
    return {
      text: `${pickBank(rng)} starts the day square. During the day it buys ${fc(c, b)} at an average of ${rs4(rb)} and sells ${fc(c, s)} at an average of ${rs4(rs)} for one ${c.one}. The closing rate is ${rs4(close)}. How much has the bank earned, if the open position is valued at the closing rate?`,
      conventions: [`All rates give the rupees for one ${c.one}. Leave interest and charges out.`],
      hints: ['How much was both bought and sold? How much is left open?', 'Rupees in, less rupees out, plus or minus the worth of the open position.'],
      working: [
        { title: 'Rupees from sales', text: `${plain(s)} × ${r4(rs)} = ${inr(s * rs)}` },
        { title: 'Rupees for purchases', text: `${plain(b)} × ${r4(rb)} = ${inr(b * rb)}` },
        { title: 'Open position', text: `${open > 0 ? 'Overbought' : 'Oversold'} by ${fc(c, Math.abs(open))}, worth ${inr(Math.abs(open) * close)} at the close` },
        { title: 'Result', text: `${inr(s * rs)} − ${inr(b * rb)} ${open > 0 ? '+' : '−'} ${inr(Math.abs(open) * close)} = ${inr(answer)}` },
      ],
      explanation: `The spread on what was bought and sold brings ${inr(Math.min(b, s) * (rs - rb))}. The open position ${part > 0 ? 'adds' : 'costs'} ${inr(Math.abs(part))}, and nobody knew this in the morning.`,
      answer,
      errors: keyed(rng, [
        err(Math.min(b, s) * (rs - rb), 'Left out the open position.', `${fc(c, Math.abs(open))} is still open, and its worth has changed.`),
        err(Math.max(b, s) * (rs - rb), 'Took the spread on the larger amount.', 'Only what was both bought and sold has earned the spread.'),
        err(Math.min(b, s) * (rs - rb) - (open > 0 ? open * (close - rb) : -open * (rs - close)), 'Gave the open position the wrong sign.', `An ${open > 0 ? 'overbought position gains if the closing rate lies above the buying rate' : 'oversold position gains if the closing rate lies below the selling rate'}.`),
        err(((b + s) / 2) * (rs - rb), 'Took the average of both amounts.', 'Follow the two parts one by one.'),
        err(Math.abs(open) * Math.abs(close - (open > 0 ? rb : rs)), 'Gave the result of the open position only.', 'The spread on the closed part comes on top.'),
      ], 3),
    };
  }, 80),
  check(q) {
    const m = /buys \D+([\d,]+\d) at an average of ₹ ([\d.]+\d) and sells \D+([\d,]+\d) at an average of ₹ ([\d.]+\d) .*closing rate is ₹ ([\d.]+\d)\./.exec(q.prompt.text) as RegExpExecArray;
    const [b, rb, s, rs, z] = m.slice(1).map((x) => Number(x.replace(/,/g, ''))) as [number, number, number, number, number];
    // Everything valued against the closing rate.
    return roundTo(b * (z - rb) + s * (rs - z), 0);
  },
});

export const bookTemplates: Template[] = [delivery, earlier, holiday, position, cashEnd, steer, result].map(twoMarks);
