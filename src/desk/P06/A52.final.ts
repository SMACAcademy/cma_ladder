/** A52.d4 and A52.d5: final accounts of a branch at cost, and the columnar accounts of a head office and a branch at wholesale price. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { simple, statement } from './A55.kit';
import { given, grab, money } from './A60.kit';
import { yearly } from './A57.kit';
import { costIn, drawPrice, loadNote, pickOffice, pickTerms, pickTown, share } from './A52.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A52');

// ---------------------------------------------------------------- d4: final accounts at cost

const L = {
  s0: 'Branch stock on 1 April 2026, at invoice price', d0: 'Branch debtors on 1 April 2026', f0: 'Branch furniture on 1 April 2026', sent: 'Goods sent to the branch, at invoice price', back: 'Goods returned by the branch, at invoice price',
  cash: 'Cash sales', credit: 'Credit sales', got: 'Cash received from debtors', bad: 'Bad debts written off', rent: 'Rent paid by the head office for the branch', pay: 'Salaries paid by the head office for the branch', s1: 'Branch stock on 31 March 2027, at invoice price',
} as const;

function buildFinal(rng: Rng): DeskSheet | null {
  const t = pickTerms(rng);
  const c = (x: number) => costIn(x, t);
  const [s0, s1, sent, back, burnt] = [drawPrice(rng, 30_000, 60_000, t), drawPrice(rng, 26_000, 56_000, t), drawPrice(rng, 2_20_000, 3_20_000, t), drawPrice(rng, 4000, 11_000, t), drawPrice(rng, 10_000, 24_000, t)];
  const goods = s0 + sent - back - burnt - s1;
  const sales = 1000 * Math.round((goods * (1.02 + 0.08 * rng.next())) / 1000);
  const cash = 1000 * Math.round((sales * (0.3 + 0.2 * rng.next())) / 1000);
  const credit = sales - cash;
  const [d0, d1] = [rng.step(16_000, 36_000, 500), rng.step(18_000, 40_000, 500)];
  const bad = rng.step(700, 2800, 100);
  const got = d0 + credit - bad - d1;
  const f0 = rng.step(20_000, 50_000, 2000);
  const wear = f0 / 10;
  const month = rng.step(1000, 2400, 100);
  const ahead = rng.int(1, 2);
  const [rent, prepaid] = [month * (12 + ahead), month * ahead];
  const pay = rng.step(12_000, 24_000, 500);
  const owed = rng.step(1000, 3000, 250);
  const claim = 500 * Math.round((c(burnt) * (0.4 + 0.3 * rng.next())) / 500);
  const loss = c(burnt) - claim;
  const gross = sales + c(s1) + c(burnt) + c(back) - c(s0) - c(sent);
  const net = gross - 12 * month - pay - owed - wear - bad - loss;
  const open = c(s0) + d0 + f0;
  const end = c(s1) + d1 + f0 - wear + prepaid - owed;
  if (!clean(c(s0), c(s1), c(sent), c(back), c(burnt), loss, gross, net, got, wear) || net < 8000 || s0 === s1) return null;
  if (open + c(sent) + rent + pay + net - cash - got - claim - c(back) !== end) return null;
  const [office, town] = [pickOffice(rng), pickTown(rng)];

  return {
    prompt: {
      text: `${office} invoices goods to its ${town} branch and uses the **final accounts system, at cost**. In the year ended 31 March 2027 goods invoiced at ${inr(burnt)} were burnt at the branch, and the head office received ${inr(claim)} from the insurer. Of the rent paid, ${inr(prepaid)} is for the next year. Salaries of ${inr(owed)} were unpaid on 31 March 2027. The other figures are given below.\n\nPrepare the ${town} Branch Trading Account and Profit and Loss Account at cost, and the ${town} Branch Account. Show what the balance of the Branch Account stands for.`,
      tables: [given([[L.s0, s0], [L.d0, d0], [L.f0, f0], [L.sent, sent], [L.back, back], [L.cash, cash], [L.credit, credit], [L.got, got], [L.bad, bad], [L.rent, rent], [L.pay, pay], [L.s1, s1]])],
    },
    conventions: [`Goods are invoiced to the branch at ${t.words}.`, 'Furniture is depreciated at 10% a year.', 'All takings are sent to the head office.', 'Goods burnt are taken out of the Trading Account at cost.'],
    checkpoints: [
      money('gross', 'Gross profit of the branch', gross, 'Bring stocks, goods sent, returns and goods burnt to cost. Leave the sales as they are.'),
      money('net', 'Net profit of the branch', net, 'Rent and salaries belong to the year, whatever was paid. The fire loss is cost less claim.', (own) => (own.gross ?? 0) - 12 * month - pay - owed - wear - bad - loss),
      money('debtors', 'Closing branch debtors', d1, 'Use a memorandum account for the debtors.'),
      money('balance', 'Balance of the Branch Account on 31 March 2027', end, 'Debit the net profit. Then see what the branch still has to answer for.', (own) => open + c(sent) + rent + pay + (own.net ?? 0) - cash - got - claim - c(back)),
    ],
    answer: [
      {
        text: [
          `**Working notes.** ${loadNote(t)}`,
          `Goods at cost: opening ${num(c(s0))}, sent ${num(c(sent))}, returned ${num(c(back))}, burnt ${num(c(burnt))}, closing ${num(c(s1))}.`,
          `Rent of the year: ${num(rent)} − ${num(prepaid)} = ${inr(12 * month)}. Salaries: ${num(pay)} + ${num(owed)} = ${inr(pay + owed)}. Loss by fire: ${num(c(burnt))} − ${num(claim)} = ${inr(loss)}.`,
          `Closing debtors: ${num(d0)} + ${num(credit)} − ${num(got)} − ${num(bad)} = ${inr(d1)}.`,
        ].join('\n'),
      },
      {
        text: '**Final accounts of the branch**',
        tables: [
          simple(`${town} Branch Trading Account, year ended 31 March 2027`, [['To Opening Stock', c(s0)], ['To Goods Sent to Branch', c(sent)], ['Less: Returned', c(back)], ['To Gross profit c/d', gross]], [['By Cash sales', cash], ['By Credit sales', credit], ['By Goods burnt', c(burnt)], ['By Closing Stock', c(s1)]]),
          simple(`${town} Branch Profit and Loss Account, year ended 31 March 2027`, [['To Rent', 12 * month], ['To Salaries', pay + owed], ['To Depreciation of furniture', wear], ['To Bad debts', bad], ['To Loss by fire', loss], ['To General Profit and Loss A/c, net profit', net]], [['By Gross profit b/d', gross]]),
        ],
      },
      {
        text: `**Books of ${office}**`,
        tables: [
          simple(`${town} Branch Account`, [['To Balance b/d, net assets', open], ['To Goods Sent to Branch A/c, at cost', c(sent)], ['To Bank A/c, rent and salaries', rent + pay], ['To General Profit and Loss A/c, net profit', net]], [['By Bank A/c, takings', cash + got], ['By Bank A/c, claim of the branch', claim], ['By Goods Sent to Branch A/c, returned', c(back)], ['By Balance c/d', end]]),
          statement('What the balance stands for: net assets at the branch', [['Stock, at cost', c(s1)], ['Debtors', d1], ['Furniture, less depreciation', f0 - wear], ['Prepaid rent', prepaid], ['Salaries unpaid', -owed], ['**Net assets**', end]]),
        ],
      },
    ],
    guide: [
      step(1, 'Stocks, goods sent and returns brought to cost, and sales left as they are'),
      step(1, `Goods burnt taken out of the Trading Account at ${inr(c(burnt))}`),
      step(0.5, `Gross profit of ${inr(gross)}`),
      step(1, `Rent of ${inr(12 * month)} and salaries of ${inr(pay + owed)} for the year`),
      step(1, `Depreciation, bad debts and the fire loss of ${inr(loss)} charged`),
      step(0.5, `Net profit of ${inr(net)}`),
      step(1, 'Branch Account debited with opening net assets, goods, payments and net profit, and credited with receipts and returns'),
      step(1, `Balance of ${inr(end)} matched with the net assets of the branch`),
    ],
    watch: [
      'The Branch Account is personal here. Debit it with the profit, and do not look for the profit as its balance.',
      'Enter the rent and salaries paid in the Branch Account, but the rent and salaries of the year in the Profit and Loss Account.',
      'The claim was received by the head office for goods of the branch, so it is credited to the Branch Account.',
    ],
  };
}

function verifyFinal(s: DeskSheet): boolean {
  const v = (k: keyof typeof L) => figure(s, L[k]);
  const m = 1 - share(s);
  const [burnt, claim, prepaid, owed] = [grab(s, /goods invoiced at ₹ ([\d,]+)/), grab(s, /received ₹ ([\d,]+)/), grab(s, /rent paid, ₹ ([\d,]+)/), grab(s, /Salaries of ₹ ([\d,]+)/)];
  const sales = v('cash') + v('credit');
  const gross = sales - (v('s0') + v('sent') - v('back') - burnt - v('s1')) * m;
  const net = gross - (v('rent') - prepaid) - (v('pay') + owed) - v('f0') / 10 - v('bad') - (burnt * m - claim);
  const debtors = v('d0') + v('credit') - v('got') - v('bad');
  // The balance from the assets that are left.
  return agrees(s, { gross, net, debtors, balance: v('s1') * m + debtors + v('f0') * 0.9 + prepaid - owed });
}

export const finalUnit = unitOf(4, 'Final accounts of a branch at cost', 'Trading and Profit and Loss Accounts, and the Branch Account proved', { build: buildFinal, verify: verifyFinal });

// ---------------------------------------------------------------- d5: wholesale price

const PLACES = ['Head office ₹', 'Branch ₹'] as const;
const W = { stock: 'Stock on 1 April 2026', bought: 'Purchases', dealers: 'Sales to dealers, at wholesale price', sent: 'Goods sent to the branch, at wholesale price', retail: 'Sales to the public, at retail price', costs: 'Expenses' } as const;

function buildWholesale(rng: Rng): DeskSheet | null {
  const [a, b] = rng.pick([[20, 50], [25, 50], [25, 60], [30, 60], [40, 75]] as const);
  const [w, r] = [100 + a, 100 + b];
  const at = (cost: number, price: number) => (cost * price) / 100;
  const [h0, bought] = [rng.step(60_000, 1_20_000, 4000), rng.step(5_00_000, 7_50_000, 10_000)];
  const [dealers, sent, o0] = [rng.step(2_80_000, 4_00_000, 10_000), rng.step(1_40_000, 2_20_000, 4000), rng.step(16_000, 40_000, 2000)];
  const o1 = rng.step(16_000, 44_000, 2000);
  const sold = o0 + sent - o1;
  const h1 = h0 + bought - dealers - sent;
  const [grossH, grossB] = [at(dealers + sent, a), at(sold, b - a)];
  const [r0, r1] = [at(o0, a), at(o1, a)];
  const costsH = 1000 * Math.round((grossH * (0.35 + 0.25 * rng.next())) / 1000);
  const costsB = 1000 * Math.round((grossB * (0.4 + 0.25 * rng.next())) / 1000);
  const [netH, netB] = [grossH + r0 - r1 - costsH, grossB - costsB];
  if (!clean(h1, grossH, grossB, r0, r1, netH, netB) || h1 < 40_000 || h1 > 1_60_000 || o0 === o1) return null;
  const [office, town] = [pickOffice(rng), pickTown(rng)];

  return {
    prompt: {
      text: `The head office of ${office} sells only to dealers, at the wholesale price. Its ${town} branch gets all its goods from the head office at the same price, and sells only to the public. The wholesale price is cost plus ${a}%, and the retail price is cost plus ${b}%. The figures of the year ended 31 March 2027 are given below.\n\nFind both closing stocks. Then prepare the Trading Account and the Profit and Loss Account in columns for the head office and the branch, and find the net profit of the whole business.`,
      tables: [
        {
          head: ['Particulars', 'Head office ₹', `${town} branch ₹`],
          rows: [
            [W.stock, num(h0), num(at(o0, w))], [W.bought, num(bought), '—'], [W.dealers, num(at(dealers, w)), '—'], [W.sent, num(at(sent, w)), '—'], [W.retail, '—', num(at(sold, r))], [W.costs, num(costsH), num(costsB)],
          ],
        },
      ],
    },
    conventions: ['The stock of the head office is valued at cost, and the stock of the branch at the wholesale price.', 'Both stock reserves are entered in the column of the head office.', 'There was no loss of goods.'],
    checkpoints: [
      money('own', 'Closing stock of the head office, at cost', h1, 'Take the cost of the goods sold and of the goods sent from the goods it had.'),
      money('branch', 'Closing stock of the branch, at wholesale price', at(o1, w), 'Bring the sales to the public down to the wholesale price first.'),
      money('grossB', 'Gross profit of the branch', grossB, 'The branch has paid the wholesale price for its goods.', (own) => at(sold, r) + (own.branch ?? 0) - at(o0, w) - at(sent, w)),
      money('netH', 'Net profit in the column of the head office', netH, 'The gross profit is on both streams of goods. Two reserves and the expenses follow.', (own) => at(dealers, w) + at(sent, w) + (own.own ?? 0) - h0 - bought + r0 - ((own.branch ?? 0) * a) / w - costsH),
      money('total', 'Net profit of the whole business', netH + netB, 'Add the two columns.', (own) => (own.netH ?? 0) + (own.grossB ?? 0) - costsB),
    ],
    answer: [
      {
        text: [
          `**Working notes.** Cost 100, wholesale price ${w}, retail price ${r}.`,
          `Head office, at cost: sold to dealers ${num(at(dealers, w))} × 100 ÷ ${w} = ${num(dealers)}, sent to the branch ${num(at(sent, w))} × 100 ÷ ${w} = ${num(sent)}. Closing stock: ${num(h0)} + ${num(bought)} − ${num(dealers)} − ${num(sent)} = ${inr(h1)}.`,
          `Branch, at wholesale price: sold ${num(at(sold, r))} × ${w} ÷ ${r} = ${num(at(sold, w))}. Closing stock: ${num(at(o0, w))} + ${num(at(sent, w))} − ${num(at(sold, w))} = ${inr(at(o1, w))}.`,
          `Stock reserves, ${a} parts in ${w}: opening ${inr(r0)}, closing ${inr(r1)}.`,
        ].join('\n'),
      },
      {
        text: '**Accounts in columns**',
        tables: [
          yearly('Trading Account, year ended 31 March 2027', PLACES, [['To Opening Stock', h0, at(o0, w)], ['To Purchases', bought, 0], ['To Goods from Head Office', 0, at(sent, w)], ['To Gross profit c/d', grossH, grossB]], [['By Sales', at(dealers, w), at(sold, r)], ['By Goods Sent to Branch', at(sent, w), 0], ['By Closing Stock', h1, at(o1, w)]]),
          yearly('Profit and Loss Account, year ended 31 March 2027', PLACES, [['To Expenses', costsH, costsB], ['To Stock Reserve, closing', r1, 0], ['To Net profit', netH, netB]], [['By Gross profit b/d', grossH, grossB], ['By Stock Reserve, opening', r0, 0]]),
        ],
      },
      {
        text: `**Whole business.** Net profit: ${num(netH)} + ${num(netB)} = **${inr(netH + netB)}**.\n**Proof at cost.** Dealers: ${a}% on ${num(dealers)} = ${num(at(dealers, a))}. Public: ${b}% on ${num(sold)} = ${num(at(sold, b))}. Together ${num(at(dealers, a) + at(sold, b))}, less expenses of ${num(costsH + costsB)} = ${inr(netH + netB)}.\nThe branch earns ${inr(netB)} more than its goods would have brought from dealers, so it pays its way if dealers could have taken all of them.`,
      },
    ],
    guide: [
      step(1, `Closing stock of the head office at cost, ${inr(h1)}`),
      step(1, `Closing stock of the branch at the wholesale price, ${inr(at(o1, w))}`),
      step(1, 'Goods sent credited to the head office and debited to the branch at the wholesale price'),
      step(1, `Gross profits of ${inr(grossH)} and ${inr(grossB)}`),
      step(1, `Opening reserve of ${inr(r0)} credited and closing reserve of ${inr(r1)} charged to the head office`),
      step(1, `Net profits of ${inr(netH)} and ${inr(netB)}`),
      step(1, `Net profit of the whole business of ${inr(netH + netB)}`),
    ],
    watch: [
      `To bring retail sales to the wholesale price, take ${w} parts in ${r}. Do not take off the difference of the two percentages.`,
      `The reserve is ${a} parts in ${w} of the branch stock, not ${a}% of it.`,
      'The opening reserve is income of this year: those goods have now been sold.',
    ],
  };
}

function verifyWholesale(s: DeskSheet): boolean {
  const [a, b] = [grab(s, /wholesale price is cost plus (\d+)%/) / 100, grab(s, /retail price is cost plus (\d+)%/) / 100];
  const [h, br] = [(k: keyof typeof W) => figure(s, W[k], 1), (k: keyof typeof W) => figure(s, W[k], 2)];
  const own = h('stock') + h('bought') - (h('dealers') + h('sent')) / (1 + a);
  const cost = br('retail') / (1 + b);
  const branch = br('stock') + h('sent') - cost * (1 + a);
  const grossB = cost * (b - a);
  // The whole business at cost, then the two columns apart.
  const total = (h('dealers') / (1 + a)) * a + cost * b - h('costs') - br('costs');
  return agrees(s, { own, branch, grossB, netH: total - (grossB - br('costs')), total });
}

export const wholesaleUnit = unitOf(5, 'Goods charged at the wholesale price', 'Columnar final accounts of head office and branch, with stock reserves', { build: buildWholesale, verify: verifyWholesale });
