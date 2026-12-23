/** C28.d5: theory. Items of a cash budget in four points, then the master budget or the use of a surplus and a shortfall in three. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { inr, step, unitsFor } from './kit';

interface Scene {
  firm: string;
  makes: string;
  /** The month in which cash is short, and why. */
  busy: string;
  why: string;
  /** What the firm plans to buy for many years. */
  asset: string;
}

const SCENES: Scene[] = [
  { firm: 'Hampi Fireworks', makes: 'sparklers', busy: 'September', why: 'stock is built up for Diwali', asset: 'a new drying shed' },
  { firm: 'Nilgiri Woollens', makes: 'sweaters', busy: 'August', why: 'yarn is bought for the winter', asset: 'four knitting machines' },
  { firm: 'Chilika Ice Creams', makes: 'ice cream', busy: 'February', why: 'stock and staff are made ready for the summer', asset: 'a second cold store' },
  { firm: 'Tawa School Bags', makes: 'school bags', busy: 'April', why: 'bags are made for the new school year', asset: 'a cutting machine' },
  { firm: 'Mahanadi Raincoats', makes: 'raincoats', busy: 'May', why: 'coats are made before the monsoon', asset: 'a sealing press' },
  { firm: 'Pamba Kites', makes: 'kites', busy: 'December', why: 'stock is built up for January’s festivals', asset: 'a printing press' },
  { firm: 'Betwa Heaters', makes: 'room heaters', busy: 'October', why: 'heaters are made before the cold sets in', asset: 'a testing bench' },
  { firm: 'Koyna Coolers', makes: 'air coolers', busy: 'March', why: 'coolers are made before the hot months', asset: 'a moulding machine' },
];

interface Item { ask: string; answer: string; mark: string }

/** Items that a clerk is unsure about; four are asked, and they always hold both kinds. */
const NO_CASH: ((x: Scene, k: number) => Item)[] = [
  (_, k) => ({ ask: `depreciation of ${inr(k)}`, answer: '**Depreciation: leave out.** It spreads the cost of an asset that was paid for earlier. No money moves now.', mark: 'Depreciation left out, as no money moves' }),
  (_, k) => ({ ask: `a provision of ${inr(k)} for doubtful debts`, answer: '**Provision for doubtful debts: leave out.** It is an entry in the books. Only a debt that is really not paid matters, and then the receipt is missing.', mark: 'Provision left out, as it is only an entry in the books' }),
  (_, k) => ({ ask: `an issue of bonus shares of ${inr(10 * k)}`, answer: '**Bonus shares: leave out.** Reserves are turned into share capital, and the members pay nothing.', mark: 'Bonus shares left out, as members pay nothing' }),
];
const CASH: ((x: Scene, k: number) => Item)[] = [
  (x, k) => ({ ask: `the purchase of ${x.asset} for ${inr(20 * k)}, to be paid at once`, answer: `**Purchase of ${x.asset}: show the full price as a payment.** It is a capital item and not an expense of the month, but the money goes out in full.`, mark: 'Asset shown at its full price in the month of payment' }),
  (_, k) => ({ ask: `an old van, in the books at ${inr(3 * k)}, to be sold for ${inr(2 * k)}`, answer: `**Old van: show ${inr(2 * k)} as a receipt.** This is the money that comes in. The loss of ${inr(k)} is not a payment.`, mark: 'Van shown at the money received, with the loss left out' }),
  (_, k) => ({ ask: `credit sales of ${inr(15 * k)}, to be paid for two months later`, answer: '**Credit sales: show them two months later.** A cash budget goes by the month in which customers pay, and it takes only what is likely to be collected.', mark: 'Credit sales shown in the month of collection' }),
];

const list = (title: string, points: readonly string[]) => ({ text: [`**${title}**`, ...points.map((t, i) => `${i + 1}. ${t}`)].join('\n') });

function build(rng: Rng): DeskSheet {
  const x = rng.pick(SCENES);
  const k = 1000 * rng.int(5, 20);
  const items = rng.shuffle([...rng.shuffle(NO_CASH).slice(0, 2), ...rng.shuffle(CASH).slice(0, 2)]).map((f) => f(x, k));
  const master = rng.pick([true, false]);
  const b = master
    ? {
        ask: '(b) What is a master budget? What does it contain, and how do the functional budgets lead to it? (3 marks)',
        title: '(b) The master budget',
        points: [
          '**Meaning.** The master budget is the summary of all functional budgets, brought into agreement with each other. Once it is approved, it is the target of the whole firm for the period.',
          '**Contents.** It normally holds a budgeted income statement, a budgeted balance sheet and the cash budget.',
          `**How it comes about.** The sales budget for ${x.makes} leads to the production budget, and this to the budgets for material, labour and overheads. Together they give the planned profit. The dates of receipts and payments give the cash budget, and the closing stocks, debtors and creditors go into the balance sheet.`,
        ],
        marks: ['Summary of all functional budgets, approved as the target', 'Income statement, balance sheet and cash budget named', 'Path from the sales budget through the others to the summary'],
      }
    : {
        ask: `(b) The cash budget shows a shortfall in ${x.busy} and a surplus some months later. Say what the firm should do about each, and why it should not issue new shares to close the gap. (3 marks)`,
        title: '(b) Shortfall and surplus',
        points: [
          `**Shortfall in ${x.busy}.** It arises because ${x.why}, and it closes when the ${x.makes} are sold. The firm should arrange an overdraft in good time, collect faster, or use the full credit of its suppliers.`,
          '**Surplus later.** First repay the overdraft. Then place what is needed again next season for a short time only, or pay suppliers early to earn their discount.',
          '**No new shares.** Shares bring in money for good. The gap lasts only for some weeks, so the money would lie idle for the rest of the year, while the members would expect a dividend on it.',
        ],
        marks: ['A short-term step for the shortfall, arranged in time', 'A short-term use of the surplus', 'Lasting capital does not suit a gap of a few weeks'],
      };
  return {
    prompt: {
      text: `${x.firm} makes ${x.makes}. In ${x.busy} it always runs short of cash, because ${x.why}. A clerk is drawing up the first cash budget of the firm and asks about four items: ${items.map((i, n) => `(${['i', 'ii', 'iii', 'iv'][n]}) ${i.ask}`).join('; ')}.\n\n(a) Say how each of the four items should be treated in the cash budget, and why. (4 marks)\n${b.ask}`,
    },
    conventions: ['Give each point one to three sentences.'],
    checkpoints: [],
    answer: [list('(a) The four items', items.map((i) => i.answer)), list(b.title, b.points)],
    guide: [...items.map((i) => step(1, `Part (a): ${i.mark}`)), ...b.marks.map((m) => step(1, `Part (b): ${m}`))],
    watch: [
      'Say for each item what is done with it **and** why. The reason carries half of the mark.',
      'Ask two things about every item: does money move, and in which month?',
      ...(master ? ['Name all three parts of the master budget.'] : ['Match the length of the remedy to the length of the gap.']),
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const x = SCENES.find((v) => s.prompt.text.startsWith(v.firm));
  const points = s.answer.flatMap((p) => p.text.split('\n').filter((l) => /^\d\. /.test(l)));
  const first = points.slice(0, 4);
  return (
    x !== undefined && s.checkpoints.length === 0 && points.length === 7 && new Set(points).size === 7 && s.guide.length === 7 && s.guide.every((g) => g.marks === 1) &&
    s.prompt.text.includes(x.why) && first.filter((l) => /: leave out\./.test(l)).length === 2 && first.filter((l) => /: show /.test(l)).length === 2
  );
}

export const theoryUnit = unitsFor('C28')(5, 'Theory: cash budget and master budget', 'How to treat four items, and three points on the plan as a whole', { build, verify });
