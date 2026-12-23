/** C08.d1: two materials in one consignment: freight by weight, insurance by value, losses on the way. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { RATE_SLACK, agrees, clean, figure, inr, num, pickFirm, printed, slack, step, unitsFor } from './kit';

const unitOf = unitsFor('C08');
const PAIRS = [['Caustic soda', 'Dye powder'], ['Quartz sand', 'Borax'], ['Rock salt', 'Potash'], ['Wheat flour', 'Cocoa powder'], ['Fire clay', 'China clay'], ['Wood pulp', 'Rosin'], ['Sulphur', 'Zinc oxide'], ['Gypsum', 'Mica flakes']] as const;

interface Good {
  list: number;
  loss: number;
  rate: number;
}
interface Terms {
  off: number;
  cover: number;
  freight: number;
  goods: Good[];
}
/** Terms of purchase under which several materials end up at a whole cost per kg. */
const TERMS: Terms[] = [];
for (const off of [10, 20, 25])
  for (const cover of [1, 2])
    for (let freight = 1; freight <= 6; freight++) {
      const goods: Good[] = [];
      for (let list = 40; list <= 400; list += 10)
        for (const loss of [2, 4, 5, 8, 10]) {
          const net = (list * (100 - off)) / 100;
          const rate = (net * (1 + cover / 100) + freight) / (1 - loss / 100);
          if (net % 1 === 0 && clean(rate)) goods.push({ list, loss, rate: Math.round(rate) });
        }
      if (goods.length >= 2) TERMS.push({ off, cover, freight, goods });
    }

function build(rng: Rng): DeskSheet | null {
  const t = rng.pick(TERMS);
  const [p, q] = rng.shuffle(t.goods).slice(0, 2) as [Good, Good];
  if (p.list === q.list || p.loss === q.loss) return null;
  const [firm, [a, b]] = [pickFirm(rng), rng.pick(PAIRS)];
  const [qp, qq] = [rng.step(2000, 8000, 500), rng.step(1000, 5000, 500)];
  const net = (g: Good, qty: number) => (qty * g.list * (100 - t.off)) / 100;
  const [np, nq] = [net(p, qp), net(q, qq)];
  const cover = ((np + nq) * t.cover) / 100;
  const freight = (qp + qq) * t.freight;
  const [cp, cq] = [np + (np * t.cover) / 100 + qp * t.freight, nq + (nq * t.cover) / 100 + qq * t.freight];
  const [dp, dq] = [(qp * p.loss) / 100, (qq * q.loss) / 100];
  const extra = Math.max(10, Math.round((dq * (0.4 + 0.8 * rng.next())) / 10) * 10);
  const abnormal = extra * q.rate;
  const gst = Math.round((np + nq) * 0.18);
  if (qp === qq || extra === dq || !clean(np, nq, cover, cp, cq, dp, dq)) return null;
  const part = (n: number) => num(Math.round(n));

  return {
    prompt: {
      text: `${firm} bought two materials from one supplier, and both came in one lorry. The firm gets full credit for the GST it pays.\n\nPrepare a statement that shows:\n(a) the total material cost of each material,\n(b) the cost per kg at which each one enters the stores ledger, and\n(c) the value of the abnormal loss, with its treatment.`,
      tables: [
        {
          head: ['Particulars', a, b],
          rows: [
            ['Quantity bought (kg)', num(qp), num(qq)],
            ['List price a kg', inr(p.list), inr(q.list)],
            ['Normal loss on the way', `${p.loss}%`, `${q.loss}%`],
            ['Quantity that arrived (kg)', num(qp - dp), num(qq - dq - extra)],
          ],
        },
        {
          head: ['Terms and costs of the consignment', 'Details'],
          rows: [
            ['Trade discount', `${t.off}% of the list price`],
            ['GST on the bill', inr(gst)],
            ['Freight for the lorry', inr(freight)],
            ['Insurance on the way', inr(cover)],
          ],
        },
      ],
    },
    conventions: ['Share the freight by weight bought and the insurance by net price.', 'Normal loss is taken on the quantity bought. Nothing is recovered for any loss.'],
    checkpoints: [
      { id: 'net', label: 'Net price of both materials, after trade discount', unit: 'rupees', value: np + nq, tolerance: 1, look: `Take ${t.off}% off quantity × list price for each, then add the two. Leave the GST out.` },
      {
        id: 'first', label: `Material cost of ${a.toLowerCase()}`, unit: 'rupees', value: cp, tolerance: 2,
        look: 'Net price + share of freight by kg + share of insurance by net price.',
        fromOwn: (own) => np + (cover * np) / (own.net ?? NaN) + qp * t.freight,
      },
      { id: 'firstRate', label: `Cost of ${a.toLowerCase()} per kg`, unit: 'rupees', value: p.rate, tolerance: RATE_SLACK, look: 'Divide by the kg that should arrive after the normal loss.', fromOwn: (own) => (own.first ?? 0) / (qp - dp) },
      {
        id: 'second', label: `Material cost of ${b.toLowerCase()}`, unit: 'rupees', value: cq, tolerance: 2,
        look: 'What is left of the price, freight and insurance after the first material.',
        fromOwn: (own) => (own.net ?? 0) + cover + freight - (own.first ?? 0),
      },
      { id: 'secondRate', label: `Cost of ${b.toLowerCase()} per kg`, unit: 'rupees', value: q.rate, tolerance: RATE_SLACK, look: 'Divide by the kg that should arrive after the normal loss, not by the kg that did.', fromOwn: (own) => (own.second ?? 0) / (qq - dq) },
      { id: 'abnormal', label: 'Value of the abnormal loss', unit: 'rupees', value: abnormal, tolerance: slack(extra), look: 'Kg lost beyond the normal × cost per kg.', fromOwn: (own) => extra * (own.secondRate ?? 0) },
    ],
    answer: [
      {
        text: [
          '**Working notes**',
          `1. Net price: ${a} ${num(qp)} × ${inr(p.list)} less ${t.off}% = ${inr(np)}. ${b} ${num(qq)} × ${inr(q.list)} less ${t.off}% = ${inr(nq)}. Together ${inr(np + nq)}.`,
          `2. Freight a kg: ${inr(freight)} ÷ ${num(qp + qq)} kg = ${inr(t.freight)}.`,
          `3. Insurance: ${inr(cover)} ÷ ${inr(np + nq)} = ${t.cover}% of the net price.`,
          `4. Quantity after normal loss: ${a} ${num(qp)} − ${num(dp)} = ${num(qp - dp)} kg. ${b} ${num(qq)} − ${num(dq)} = ${num(qq - dq)} kg.`,
          '5. GST is left out, because the firm gets full credit for it.',
        ].join('\n'),
      },
      {
        text: '**(a) and (b) Statement of material cost**',
        tables: [
          {
            head: ['Particulars', `${a} (₹)`, `${b} (₹)`],
            rows: [
              ['Net price', num(np), num(nq)],
              ['Freight, by weight', num(qp * t.freight), num(qq * t.freight)],
              ['Insurance, by net price', part((np * t.cover) / 100), part((nq * t.cover) / 100)],
              ['**Total material cost**', `**${num(cp)}**`, `**${num(cq)}**`],
              ['Kg after normal loss', num(qp - dp), num(qq - dq)],
              ['**Cost per kg**', `**${num(p.rate)}**`, `**${num(q.rate)}**`],
            ],
          },
        ],
      },
      {
        text: `**(c) Abnormal loss**\n${b}: ${num(qq - dq)} kg should have arrived and ${num(qq - dq - extra)} kg did. Abnormal loss = ${num(extra)} kg × ${inr(q.rate)} = **${inr(abnormal)}**.\nIt is charged to the Costing Profit and Loss Account and kept out of material cost. ${a} lost no more than the normal quantity.`,
      },
    ],
    guide: [
      step(1, `Net price of ${inr(np)} and ${inr(nq)}, after trade discount`),
      step(0.5, 'GST left out, with the reason'),
      step(1, `Freight shared by weight at ${inr(t.freight)} a kg`),
      step(1, `Insurance shared by net price, ${t.cover}% of each`),
      step(0.5, `Total material cost of ${inr(cp)} and ${inr(cq)}`),
      step(1, `Quantities after normal loss, ${num(qp - dp)} kg and ${num(qq - dq)} kg`),
      step(0.5, `Cost per kg of ${inr(p.rate)} and ${inr(q.rate)}`),
      step(1, `Abnormal loss of ${num(extra)} kg valued at ${inr(abnormal)}`),
      step(0.5, 'Abnormal loss charged to the Costing Profit and Loss Account'),
    ],
    watch: [
      'Divide by the quantity that **should** arrive. The abnormal loss must not raise the cost of the rest.',
      'Freight follows **weight** and insurance follows **value**. State the basis in your answer.',
      'Give the reason for leaving out the GST in one line. It earns marks.',
    ],
  };
}

/** Works a rupee of net price and a kg of freight through to the ledger, from the printed tables. */
function verify(s: DeskSheet): boolean {
  const col = (label: string, k: number) => figure(s, label, k);
  const keep = 1 - figure(s, 'Trade discount') / 100;
  const net = [1, 2].map((k) => col('Quantity bought (kg)', k) * col('List price a kg', k) * keep) as [number, number];
  const kg = [1, 2].map((k) => col('Quantity bought (kg)', k)) as [number, number];
  const all = net[0] + net[1];
  const [freight, cover] = [figure(s, 'Freight for the lorry'), figure(s, 'Insurance on the way')];
  const cost = [0, 1].map((k) => (net[k] as number) * (1 + cover / all) + (freight * (kg[k] as number)) / (kg[0] + kg[1])) as [number, number];
  const due = [1, 2].map((k) => (kg[k - 1] as number) * (1 - (printed(s, 'Normal loss on the way', k)[0] ?? NaN) / 100)) as [number, number];
  const rate = [cost[0] / due[0], cost[1] / due[1]] as const;
  if (Math.abs(due[0] - col('Quantity that arrived (kg)', 1)) > 1e-6) return false;
  return agrees(s, { net: all, first: cost[0], firstRate: rate[0], second: cost[1], secondRate: rate[1], abnormal: (due[1] - col('Quantity that arrived (kg)', 2)) * rate[1] });
}

export const purchaseUnit = unitOf(1, 'Cost of two materials bought together', 'A statement of material cost, with joint costs shared and losses treated', { build, verify });
