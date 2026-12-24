/** F27.d3: commercial paper against a bank loan. F27.d4: an export order from packing credit to the discounted bill. */
import { toDecimals } from '@/engine/math/round';
import type { Rng } from '@/generators/rng';
import { paperCost } from '@/engine/finance/workingCapital';
import type { DeskSheet } from '../types';
import { agrees, clean, grab, inr, pickCompany, rupeeCheck, statement, step, unitsFor } from './F23.kit';

const unitOf = unitsFor('F27');
const CR = 1_00_00_000;
const rate = (x: number): string => `${toDecimals(x, 2)}%`;

// ---------------------------------------------------------------- d3: commercial paper

function buildPaper(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const face = rng.pick([5, 8, 10, 20]) * CR;
  const days = rng.pick([90, 120, 180]);
  const y = rng.pick([7, 7.5, 8, 8.5, 9]);
  const price = 100 - Math.round((y * days) / 36) / 10 + rng.pick([0, 0.1]);
  const [rating, agent, stamp] = [face * rng.pick([0.0005, 0.001]), face * rng.pick([0.0002, 0.0003]), face * rng.pick([0.0001, 0.0002])];
  const gross = (face * Math.round(price * 10)) / 1000;
  const costs = rating + agent + stamp;
  const net = gross - costs;
  const paper = face - net;
  const k = rng.pick([7.8, 8.4, 9, 9.6, 10.2]);
  const bank = (net * k * days) / 36_000;
  const diff = Math.abs(bank - paper);
  const e = paperCost(net, face, days, 360);
  if (!clean(gross, rating, agent, stamp, net, bank, diff) || diff < 40_000 || diff > 0.4 * paper || Math.abs(e - k) < 0.1) return null;
  const cheap = paper < bank;

  return {
    prompt: {
      text: `${firm} needs money for ${days} days to build up stocks. It can issue commercial paper with a face value of ${inr(face)} at ₹ ${toDecimals(price, 2)} for every ₹ 100. It would pay ${inr(rating)} for the rating, ${inr(agent)} to the issuing and paying agent, and ${inr(stamp)} of stamp duty. Its bank would lend a sum equal to the net receipt for the same time at ${k}% a year.\n\n(a) What is the net receipt from the paper, and what does the paper cost in rupees for the ${days} days?\n(b) What is its effective cost a year?\n(c) What would the bank charge for the same money and time, and which source is cheaper by how much?\n(d) Name two points other than cost that speak for the bank.`,
    },
    conventions: ['Take a year of 360 days. Interest is simple, and the bank’s interest is paid at the end.', 'All costs of the issue are paid at the start.'],
    checkpoints: [
      rupeeCheck('net', 'Net receipt from the paper', net, 'Issue price less all three costs.'),
      rupeeCheck('paper', `Cost of the paper for ${days} days`, paper, 'What is repaid against what was received.', (x) => face - (x.net ?? 0)),
      rupeeCheck('bank', `Interest at the bank for ${days} days`, bank, 'On the net receipt, for the same time.', (x) => ((x.net ?? 0) * k * days) / 36_000),
      rupeeCheck('diff', 'Difference between the two', diff, 'The larger less the smaller.', (x) => Math.abs((x.bank ?? 0) - (x.paper ?? 0))),
    ],
    answer: [
      {
        text: '**(a) Net receipt and cost**',
        tables: [
          statement(`Commercial paper of ${firm} (₹)`, ['Amount'], [
            [`Issue price: ${toDecimals(price, 2)}% of ${inr(face)}`, gross], ['Less: Credit rating', rating], ['Less: Issuing and paying agent', agent], ['Less: Stamp duty', stamp], ['**Net receipt**', net], ['Repaid after the period', face], [`**Cost for ${days} days**`, paper],
          ]),
        ],
      },
      { text: `**(b) Effective cost a year**\n${inr(paper)} ÷ ${inr(net)} × 360 ÷ ${days} = **${rate(e)}** a year. It is measured on the net receipt, as this is the money that the company can use. The discount alone would give ${rate(paperCost(gross, face, days, 360))}. The rest is the effect of the issue costs.` },
      { text: `**(c) The bank**\nInterest: ${inr(net)} × ${k}% × ${days} ÷ 360 = ${inr(bank)}.\n**${cheap ? 'The paper' : 'The bank'} is cheaper by ${inr(diff)}** for the ${days} days. The yearly rates tell the same: ${rate(e)} against ${k}%.` },
      { text: '**(d) For the bank**\n1. A bank that knows the company may extend a loan if stocks sell slowly. Paper has to be repaid on its date.\n2. Paper finds buyers only while the rating is good and the market is calm. A bank relationship is steadier.\nOther sound points: a loan can often be repaid early, it needs no rating, and the company’s need does not become known to the market.' },
    ],
    guide: [
      step(1, `Issue price of ${inr(gross)}`),
      step(1, `Net receipt of ${inr(net)} after three costs`),
      step(1, `Cost of ${inr(paper)} for the period`),
      step(1, `Effective cost of ${rate(e)} a year, on the net receipt`),
      step(1, `Interest of ${inr(bank)} at the bank for the same money and time`),
      step(1, `${cheap ? 'The paper' : 'The bank'} named as cheaper, by ${inr(diff)}`),
      step(1, 'Two sound points for the bank, each with a reason'),
    ],
    watch: ['Divide by the net receipt, not by the face value.', 'Turn the cost for the period into a yearly rate before you compare it with the bank’s rate.', 'Compare the two sources on the same sum of money.'],
  };
}

function verifyPaper(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const face = g(/face value of ₹ ([\d,]+)/);
  const net = (face / 100) * g(/at ₹ ([\d.]+) for every/) - g(/pay ₹ ([\d,]+) for the rating/) - g(/₹ ([\d,]+) to the issuing/) - g(/₹ ([\d,]+) of stamp/);
  const bank = (((net * g(/same time at ([\d.]+)% a year/)) / 100) * g(/money for (\d+) days/)) / 360;
  return agrees(s, { net, paper: face - net, bank, diff: Math.abs(face - net - bank) });
}

// ---------------------------------------------------------------- d4: an export order

function buildExport(rng: Rng): DeskSheet | null {
  const firm = pickCompany(rng);
  const usd = rng.step(40_000, 1_50_000, 10_000);
  const [r0, move] = [rng.step(82, 90, 1), rng.pick([-1, -0.5, 0.5, 1])];
  const r1 = r0 + move;
  const share = rng.pick([60, 70, 75, 80]);
  const [d1, d2] = [rng.pick([60, 72, 90, 120]), rng.pick([30, 45, 60, 90])];
  const [k1, k2] = [rng.pick([7, 7.5, 8]), rng.pick([8, 8.5, 9])];
  const order = usd * r0;
  const loan = (order * share) / 100;
  const i1 = (loan * k1 * d1) / 36_000;
  const bill = usd * r1;
  const i2 = (bill * k2 * d2) / 36_000;
  const pays = bill - i2;
  const left = pays - loan - i1;
  if (!clean(order, loan, i1, bill, i2, left) || d1 === d2) return null;

  return {
    prompt: {
      text: `${firm} has an export order for carpets worth $ ${usd.toLocaleString('en-US')}. On the day of the order, a dollar is worth ₹ ${toDecimals(r0, 2)}, and the bank gives packing credit of ${share}% of the order’s value in rupees at ${k1}% a year. The carpets are shipped ${d1} days later. On that day the company draws a bill for the full price, due after ${d2} days. The bank discounts the bill at ₹ ${toDecimals(r1, 2)} a dollar and at ${k2}% a year. Out of the proceeds it recovers the packing credit with its interest.\n\n(a) Work out the packing credit and its interest up to shipment.\n(b) What does the bank pay for the bill, and how much is left for the company after the packing credit has been recovered?\n(c) How does the chain finance the company from the order to the buyer’s payment? What would happen if the carpets were sold at home instead?`,
    },
    conventions: ['Take a year of 360 days. Interest is simple, and the discount is taken on the full bill in rupees.'],
    checkpoints: [
      rupeeCheck('loan', 'Packing credit', loan, 'A share of the order at the rate of the first day.'),
      rupeeCheck('i1', 'Interest on the packing credit up to shipment', i1, `For ${d1} days.`, (x) => ((x.loan ?? 0) * k1 * d1) / 36_000),
      rupeeCheck('pays', 'Sum that the bank pays for the bill', pays, 'The bill at the rate of the day of shipment, less the discount.'),
      rupeeCheck('left', 'Left for the company', left, 'The packing credit and its interest come off.', (x) => (x.pays ?? 0) - (x.loan ?? 0) - (x.i1 ?? 0)),
    ],
    answer: [
      { text: `**(a) Before shipment**\nOrder in rupees: ${usd.toLocaleString('en-US')} × ₹ ${toDecimals(r0, 2)} = ${inr(order)}.\nPacking credit: ${inr(order)} × ${share}% = **${inr(loan)}**.\nInterest: ${inr(loan)} × ${k1}% × ${d1} ÷ 360 = **${inr(i1)}**.` },
      {
        text: '**(b) At shipment**',
        tables: [
          statement('Money from the bill (₹)', ['Amount'], [
            [`Bill: ${usd.toLocaleString('en-US')} × ₹ ${toDecimals(r1, 2)}`, bill], [`Less: Discount, ${k2}% for ${d2} days`, i2], ['**Paid by the bank**', pays], ['Less: Packing credit', loan], ['Less: Interest on it', i1], ['**Left for the company**', left],
          ]),
        ],
      },
      { text: `**(c) The chain**\nPacking credit pays for wool, wages and packing for ${d1} days. When the ship sails, the bill takes its place: the bank pays at once and waits ${d2} days for the buyer. So the company is financed through the whole of the ${d1 + d2} days, and the money from the buyer pays the bank.\nPacking credit is given for exports only. If the carpets were sold at home, there would be no export bill to repay it. The bank would ask for its money, usually with interest at its normal or a penal rate from the first day.` },
    ],
    guide: [
      step(1, `Order of ${inr(order)} at the rate of the first day, and a packing credit of ${inr(loan)}`),
      step(1, `Interest of ${inr(i1)} for ${d1} days`),
      step(1, `Bill of ${inr(bill)} at the rate of the day of shipment`),
      step(1, `Discount of ${inr(i2)}, and ${inr(pays)} paid by the bank`),
      step(1, `${inr(left)} left after packing credit and interest`),
      step(1, 'Credit after shipment shown to replace credit before it'),
      step(1, 'Loss of the export terms if the goods are sold at home'),
    ],
    watch: ['Two rates of exchange are given. Use each on its own day.', 'The discount is taken on the full bill, not on what is left.', 'Packing credit ends with shipment.'],
  };
}

function verifyExport(s: DeskSheet): boolean {
  const g = (re: RegExp) => grab(s, re);
  const usd = g(/worth \$ ([\d,]+)/);
  const loan = (usd * g(/dollar is worth ₹ ([\d.]+)/) * g(/credit of (\d+)%/)) / 100;
  const i1 = (loan * g(/in rupees at ([\d.]+)% a year/) * g(/shipped (\d+) days/)) / 36_000;
  const pays = usd * g(/bill at ₹ ([\d.]+) a dollar/) * (1 - (g(/dollar and at ([\d.]+)% a year/) * g(/due after (\d+) days/)) / 36_000);
  return agrees(s, { loan, i1, pays, left: pays - loan - i1 });
}

export const paper = unitOf(3, 'Commercial paper or a bank loan', 'Net receipt, effective cost, and a comparison with bank credit', { build: buildPaper, verify: verifyPaper });
export const order = unitOf(4, 'Financing an export order', 'Packing credit, a discounted export bill, and what is left for the exporter', { build: buildExport, verify: verifyExport });
