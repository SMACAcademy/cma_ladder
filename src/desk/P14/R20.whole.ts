/** R20.d1: a whole question. One balance sheet abroad under four methods, the reason for the four results, a loan as cover with its cash effect, and advice in view of a limit in a loan contract. */
import { exposed, translated, type Item, type Method } from '@/engine/markets/translation';
import { METHOD, NAMES, dec, drawRates, drawSheet, fc, pickAbroad, pickParent, plain, sheetTable } from '@/generators/R/R20.shared';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { printedRow } from './R18.kit';
import { amount, grab, near, patient } from './V01.kit';
import { agrees, inr, step, unitsFor } from './kit';

const ORDER = ['closing', 'nonCurrent', 'monetary', 'temporal'] as const;
const ITEMS: readonly Item[] = ['cash', 'debtors', 'stock', 'plant', 'payables', 'loan'];
const STOCK = 'Stock, at today’s market price';
const r2 = (v: number) => dec(v, 2);
const minus = (x: number) => `${x < 0 ? '−' : ''}${plain(Math.abs(near(x)))}`;
const word = (x: number) => (x > 0 ? 'gain' : 'loss');

function build(rng: Rng): DeskSheet | null {
  const { c, land } = pickAbroad(rng);
  const s = drawSheet(rng);
  if (s === null) return null;
  const [old, now] = drawRates(rng, c);
  const by = (m: Method) => translated(s, m, old, now, true);
  const diff = ORDER.map((m) => near(by(m).difference * 1000)) as [number, number, number, number];
  const [low, high] = [now - rng.int(6, 14) / 2, now + rng.int(12, 20) / 2];
  const net = exposed(s, 'closing') * 1000;
  const [abroad, home] = [rng.int(4, 7), rng.int(9, 13)];
  const fall = net * (now - low);
  const cash = (rate: number) => near((net * now * (100 + home)) / 100) - near((net * (100 + abroad) * rate) / 100);
  const [down, up] = [cash(low), cash(high)];
  // Owners' funds and the limit of the lenders, in whole lakh.
  const limit = rng.int(20, 60) * 1_00_00_000;
  const room = Math.round((fall * rng.pick([0.4, 0.6, 0.75, 1.3, 1.6, 2])) / 1_00_000) * 1_00_000;
  const funds = limit + room;
  const breach = funds - fall < limit;
  if (diff.some((v) => Math.abs(v) < 50_000) || new Set(diff.map(Math.abs)).size < 4 || up > -200_000 || down < 200_000 || Math.abs(funds - fall - limit) < 2_00_000) return null;
  const cells = (label: string, of: (m: Method) => number) => [label, ...ORDER.map((m) => minus(of(m)))];
  const parent = pickParent(rng);
  return {
    prompt: {
      text: `${parent} owns a company in ${land} that runs its own business. Its balance sheet is shown below. When the items came into the books, the ${c.one} stood at ₹ ${r2(old)}. Now it stands at ₹ ${r2(now)}. The stock has just been set to its market price of today.\n\n(a) Translate the balance sheet by the closing rate, the current and non-current, the monetary and non-monetary and the temporal method. Which gain or loss does each one show?\n(b) Explain the four results by the net sum that is exposed under each method.\n(c) The group uses the closing rate method. It fears that the ${c.one} will fall to ₹ ${r2(low)} within a year. What would its books lose? The finance head has a plan: the company in ${land} takes a loan for one year at ${abroad}% that closes the exposure, and sends the money home at once. There it pays back a rupee loan at ${home}%. What does the plan bring or cost in cash after one year if the ${c.one} falls to ₹ ${r2(low)}, and what if it rises to ₹ ${r2(high)}?\n(d) The owners’ funds of the group are ${inr(funds)}. If they fall below ${inr(limit)}, a bank may claim back its loans at once. Nothing else is expected to change them. Should the group carry out the plan?`,
      tables: [sheetTable(s, c, { stock: STOCK })],
    },
    conventions: [
      `The rates give the rupees for one ${c.one}.`,
      'Owners’ money of the company abroad stays at the old rate.',
      'Net assets abroad stay as they are during the coming year. Interest is simple and runs for one full year. The loan abroad is paid back with its interest at the rate of that day.',
      'Leave taxes and charges out. Round each sum to the nearest rupee.',
    ],
    checkpoints: [
      amount('closing', 'Closing rate method: size of the difference', Math.abs(diff[0]), 'Which items take the new rate here? All of them.'),
      amount('current', 'Current and non-current method: size of the difference', Math.abs(diff[1]), 'Cash, debtors, stock and creditors take the new rate.'),
      amount('monetary', 'Monetary and non-monetary method: size of the difference', Math.abs(diff[2]), 'Stock is not money, but the long-term loan is.'),
      amount('fall', 'Loss in the books if the rate falls next year', fall, 'The same net sum as in (a), times the new move.', (own) => ((own.closing ?? 0) / Math.abs(now - old)) * (now - low), 0.0001),
      amount('down', 'Plan: cash gained after a fall', down, 'Compare what the rupee loan would have cost with what the loan abroad costs.'),
      amount('up', 'Plan: cash lost after a rise', -up, 'Only the rate of repayment has changed.', (own) => near((net * (100 + abroad) * (high - low)) / 100) - (own.down ?? 0), 0.0005),
    ],
    answer: [
      {
        text: '**(a) Translation**',
        tables: [{
          caption: '₹ thousand',
          head: ['Item', 'Closing', 'Current', 'Monetary', 'Temporal'],
          rows: [
            ...ITEMS.slice(0, 4).map((i) => cells(i === 'stock' ? 'Stock, market price' : NAMES[i], (m) => s[i] * by(m).rates[i])),
            cells('**Assets**', (m) => by(m).assets),
            ...ITEMS.slice(4).map((i) => cells(NAMES[i], (m) => s[i] * by(m).rates[i])),
            cells('Owners’ money, old rate', (m) => by(m).equity),
            cells('**Gain, or − loss**', (m) => by(m).difference),
          ],
        }],
      },
      { text: ORDER.map((m, i) => `- **${(METHOD[m].charAt(0).toUpperCase() + METHOD[m].slice(1))}:** a ${word(diff[i] as number)} of **${inr(Math.abs(diff[i] as number))}**`).join('\n') },
      {
        text: [
          '**(b) Why four results?**',
          `The rate has ${now > old ? 'risen' : 'fallen'} by ₹ ${r2(Math.abs(now - old))}. Each result is this move times the assets less debts that take the new rate:`,
          ...ORDER.map((m) => { const x = exposed(s, m, true); return `- ${METHOD[m].charAt(0).toUpperCase() + METHOD[m].slice(1)}: ${c.sign} ${minus(x)} thousand${m === 'closing' ? ', all items' : m === 'nonCurrent' ? ', without plant and long-term loan' : m === 'monetary' ? ', without stock and plant' : ', without the plant only, as the stock was valued today'}`; }),
          `Net assets ${now > old ? 'gain when the currency rises, net debts lose' : 'lose when the currency falls, net debts gain'}. The company and its cash are the same in all four cases.`,
        ].join('\n'),
      },
      {
        text: [
          '**(c) The coming year**',
          `**Books without cover:** ${plain(net)} × (${r2(now)} − ${r2(low)}) = a loss of **${inr(fall)}**.`,
          `**Loan:** all net assets are exposed, so the loan is ${fc(c, net)}. Sent home, it pays back ${plain(net)} × ${r2(now)} = ${inr(net * now)}. After a year this saves ${inr(net * now)} × ${dec(1 + home / 100, 2)} = ${inr(near((net * now * (100 + home)) / 100))}.`,
          `**Rate at ₹ ${r2(low)}:** repayment ${plain(net)} × ${dec(1 + abroad / 100, 2)} × ${r2(low)} = ${inr(near((net * (100 + abroad) * low) / 100))}. The plan brings **${inr(down)}** in cash.`,
          `**Rate at ₹ ${r2(high)}:** repayment ${plain(net)} × ${dec(1 + abroad / 100, 2)} × ${r2(high)} = ${inr(near((net * (100 + abroad) * high) / 100))}. The plan costs **${inr(-up)}** in cash, while the gain in the books cannot be spent.`,
        ].join('\n'),
      },
      {
        text: [
          `**(d) Advice: ${breach ? 'carry out the plan' : 'do not carry out the plan'}.**`,
          `After the fall that the group fears, its owners’ funds would be ${inr(funds)} − ${inr(fall)} = ${inr(funds - fall)}. This is ${breach ? 'below' : 'above'} the limit of ${inr(limit)}.`,
          breach
            ? 'A loss in the books would thus have a real effect: the bank could claim its loans back at a bad time. This danger can justify cover, although a rise of the rate would then cost cash. A smaller loan may do as well, if it just keeps the funds above the limit. The group should also ask the bank to leave translation differences out of the limit.'
            : 'The loss would stay in a reserve and have no further effect. The company abroad runs its own business, and nobody plans to sell it. The plan would put real cash at risk in order to steady a figure in the books. The group should watch the limit, and look at cover again if the funds come near to it.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Closing rate method: a ${word(diff[0])} of ${inr(Math.abs(diff[0]))}`),
      step(1, `Current and non-current method: a ${word(diff[1])} of ${inr(Math.abs(diff[1]))}`),
      step(1, `Monetary and temporal method: a ${word(diff[2])} of ${inr(Math.abs(diff[2]))} and a ${word(diff[3])} of ${inr(Math.abs(diff[3]))}, with the stock as the reason`),
      step(1, 'Results explained by the net sum at the new rate, with its direction'),
      step(1, `Loss of ${inr(fall)} in the books, and a loan of the same net sum`),
      step(1, `Cash of the plan: ${inr(down)} gained after a fall, ${inr(-up)} lost after a rise`),
      step(1, `Advice ${breach ? 'for' : 'against'} the plan, based on owners’ funds of ${inr(funds - fall)} after the fall`),
    ],
    watch: [
      'Write the rate next to each item before you multiply.',
      'The long-term loan is money, but it is not a current item.',
      'Keep the loss in the books and the cash of the plan apart.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const p = s.prompt.text;
  const [cash, debtors, stock, plant, creditors, loan] = ['Cash', 'Debtors', STOCK, NAMES.plant, 'Creditors', NAMES.loan].map((l) => printedRow(s, l)[0] as number) as [number, number, number, number, number, number];
  const [old, now, low, high] = [/books, the [\w ]+ stood at ₹ ([\d.]+\d)/, /Now it stands at ₹ ([\d.]+\d)/, /will fall to ₹ ([\d.]+\d)/, /rises to ₹ ([\d.]+\d)/].map((re) => Number(re.exec(p)?.[1])) as [number, number, number, number];
  const [abroad, home, funds, limit] = [/one year at (\d+)%/, /rupee loan at (\d+)%/, /group are ₹ ([\d,]*\d)/, /fall below ₹ ([\d,]*\d)/].map((re) => grab(s, re)) as [number, number, number, number];
  const d = (now - old) * 1000;
  const net = cash + debtors + stock + plant - creditors - loan;
  const fall = net * 1000 * (now - low);
  const plan = (rate: number) => net * 1000 * now * (1 + home / 100) - net * 1000 * (1 + abroad / 100) * rate;
  return (s.answer[4]?.text ?? '').startsWith(`**(d) Advice: ${funds - fall < limit ? 'carry out the plan' : 'do not carry out the plan'}.**`)
    && agrees(s, {
      closing: Math.abs(net * d), current: Math.abs((cash + debtors + stock - creditors) * d), monetary: Math.abs((cash + debtors - creditors - loan) * d),
      fall, down: plan(low), up: -plan(high),
    });
}

export const wholeUnit = wholeQuestion(unitsFor('R20')(1, 'Four methods, one company abroad', 'Translation of a balance sheet by four methods, the exposed sum behind each result, a loan abroad as cover with its effect on cash, and advice in view of a limit set by a bank', { build: patient(build, 800), verify }));
