/** V20.d2: like firms. Take a special gain out of earnings, sort out a firm that does not fit, value by three multiples, weigh them, and set the price against the result. */
import { weightedMean } from '@/engine/investment/firmValue';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { amount, at, cellNumber, cr, crore, dec, grab, near, patient, side, sum, tidy } from './V17.kit';
import { agrees, inr, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Kesariya Spices Ltd', trade: 'ground spices', like: ['Lavanga Masala Ltd', 'Jeera Gold Ltd', 'Haldi House Ltd'], sold: 'an old warehouse' },
  { firm: 'Nupur Jewels Ltd', trade: 'silver jewellery', like: ['Payal Silver Ltd', 'Rajat Ornaments Ltd', 'Kundan Crafts Ltd'], sold: 'a shop building' },
  { firm: 'Tarangini Boats Ltd', trade: 'fishing boats', like: ['Samudra Hulls Ltd', 'Naukaa Works Ltd', 'Lahari Marine Ltd'], sold: 'a plot at the harbour' },
  { firm: 'Bhavana Books Ltd', trade: 'school books', like: ['Patra Prints Ltd', 'Akshar Press Ltd', 'Vidya Pages Ltd'], sold: 'its old printing hall' },
  { firm: 'Marudhar Tiles Ltd', trade: 'roof tiles', like: ['Khaprail Works Ltd', 'Chhat Tiles Ltd', 'Mitti Kilns Ltd'], sold: 'a used-up clay pit' },
] as const;
const ODD = [
  { note: 'A takeover offer has just lifted its price', why: 'its price contains the offer', pe: [40, 55], ev: [18, 24], pb: [6, 8] },
  { note: 'It made hardly any profit after a flood', why: 'its profit of one bad year gives ratios without meaning', pe: [70, 110], ev: [26, 34], pb: [2, 3] },
  { note: 'It earns 80% of its profit with medicines', why: 'most of its profit comes from another trade', pe: [34, 46], ev: [16, 22], pb: [6, 9] },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const odd = rng.pick(ODD);
  const eps = rng.int(10, 40);
  const gain = rng.int(3, 12);
  const book = rng.step(60, 260, 10);
  const shares = rng.pick([2, 4, 5, 8, 10]);
  /** Three figures that differ, not too far apart, with a whole mean. */
  const three = (from: number, to: number) => {
    for (let i = 0; i < 100; i++) {
      const x = [rng.int(from, to), rng.int(from, to), rng.int(from, to)];
      if (sum(x) % 3 === 0 && new Set(x).size === 3 && Math.max(...x) <= 1.6 * Math.min(...x)) return x;
    }
    return [from, from + 1, from + 2];
  };
  const [pe, ev, pb] = [three(12, 24), three(6, 12), three(15, 32).map((x) => x / 10)];
  const [mpe, mev, mpb] = [pe, ev, pb].map((x) => tidy(sum(x) / 3)) as [number, number, number];
  const ebitda = rng.step(60, 480, 10);
  const debt = rng.step(80, 600, 10);
  const cash = rng.step(20, 120, 10);
  const [a, b, d] = [tidy(eps * mpe), tidy((ebitda * mev - debt + cash) / shares), tidy(book * mpb)];
  const w = rng.pick([[40, 40, 20], [50, 40, 10], [40, 50, 10], [50, 30, 20]] as const);
  const raw = weightedMean([a, b, d], w);
  const value = near(raw);
  const quote = near((value * rng.pick([78, 85, 90, 110, 116, 124])) / 100);
  const spread = (x: readonly number[]) => Math.max(...x) / Math.min(...x);
  if ([a, b, d].some((x) => Math.abs(x - Math.round(x)) > 1e-6)) return null;
  if (a < 80 || b < 60 || d < 60 || spread([a, b, d]) > 1.5 || spread([a, b, d]) < 1.08 || debt <= cash || Math.abs((raw % 1) - 0.5) < 0.03) return null;
  const strange = [rng.int(odd.pe[0], odd.pe[1]), rng.int(odd.ev[0], odd.ev[1]), rng.int(odd.pb[0] * 10, odd.pb[1] * 10) / 10];
  const place = rng.int(0, 3);
  const names = [...c.like] as string[];
  const oddName = rng.pick(['Trishul Ventures Ltd', 'Aarohan Holdings Ltd', 'Saptarang Group Ltd']);
  const peers = names.map((n, i) => [n, String(at(pe, i)), String(at(ev, i)), dec(at(pb, i), 1), rng.pick(['Like size and growth', 'Like growth and margins', 'Same customers, like growth'])]);
  peers.splice(place, 0, [oddName, String(strange[0]), String(strange[1]), dec(at(strange, 2), 1), odd.note]);
  const naive = tidy((eps + gain) * mpe);
  const gap = Math.abs(quote - value);
  const where = side(quote, value);
  return {
    prompt: {
      text: `${c.firm} sells ${c.trade}. An analyst values its share by the multiples of four listed companies. These are the figures of ${c.firm} for the last year:\n- Earnings per share: ${inr(eps + gain)}. This includes ${inr(gain)} from the sale of ${c.sold}, after tax.\n- EBITDA, without this gain: ${crore(ebitda)}. Loans: ${crore(debt)}. Cash: ${crore(cash)}. Shares: ${shares} crore.\n- Book value: ${inr(book)} a share.\n\nAll multiples in the table are on figures of the last year. The analyst gives a weight of ${w[0]}% to earnings, ${w[1]}% to the value of the firm and ${w[2]}% to book value. The share trades at ${inr(quote)}.\n\n(a) Which of the four companies would you leave out? Which earnings per share would you use? Give your reasons.\n(b) Work out the average multiples and the three values of a share.\n(c) Work out the weighted value and the gap to the price.\n(d) Is it sensible that book value has the lowest weight here? For which kind of company would it deserve the highest?\n(e) What can this valuation not tell you?`,
      tables: [{ head: ['Company', 'Price ÷ earnings', 'Value of the firm ÷ EBITDA', 'Price ÷ book value', 'Remark'], rows: peers }],
    },
    conventions: ['Use the plain average of the companies that fit.', 'Show the weighted value to the nearest rupee.'],
    checkpoints: [
      amount('pe', 'Value of a share by earnings', a, 'Will the sale come again next year?'),
      amount('ev', 'Value of a share by the value of the firm', b, 'From the whole firm to the shareholders: what comes off, and what is added?'),
      amount('pb', 'Value of a share by book value', d, 'Average multiple times book value of a share.'),
      amount('value', 'Weighted value of a share', value, 'Each value counts with its own weight.', (o) => near(((o.pe ?? 0) * w[0] + (o.ev ?? 0) * w[1] + (o.pb ?? 0) * w[2]) / 100)),
      amount('gap', 'Gap between price and weighted value', gap, 'Take the smaller figure off the larger one.', (o) => Math.abs(quote - (o.value ?? 0))),
    ],
    answer: [
      { text: `**(a) What fits?**\n**${oddName}** is left out: ${odd.why}. The other three have like growth and the same trade.\nEarnings per share: ${inr(eps + gain)} − ${inr(gain)} = **${inr(eps)}**. The sale of ${c.sold} will not come again. With the gain, the value by earnings would be ${inr(naive)}, as if it came every year.` },
      {
        text: '**(b) Three values**',
        tables: [{
          head: ['Base', 'Average of three', 'Working', 'Value of a share'],
          rows: [
            ['Earnings', `(${pe.join(' + ')}) ÷ 3 = ${mpe}`, `${mpe} × ${inr(eps)}`, `**${inr(a)}**`],
            ['Value of the firm', `(${ev.join(' + ')}) ÷ 3 = ${mev}`, `(${mev} × ${cr(ebitda)} − ${cr(debt)} + ${cr(cash)}) ÷ ${shares}`, `**${inr(b)}**`],
            ['Book value', `(${pb.map((x) => dec(x, 1)).join(' + ')}) ÷ 3 = ${dec(mpb, 1)}`, `${dec(mpb, 1)} × ${inr(book)}`, `**${inr(d)}**`],
          ],
        }],
      },
      { text: `**(c) Weighted value**\n${dec(w[0] / 100, 2)} × ${cr(a)} + ${dec(w[1] / 100, 2)} × ${cr(b)} + ${dec(w[2] / 100, 2)} × ${cr(d)} = **${inr(value)}**.\nThe price of ${inr(quote)} lies **${where}** this estimate, by **${inr(gap)}** or ${dec((gap / value) * 100, 0)}%. The three values themselves run from ${inr(Math.min(a, b, d))} to ${inr(Math.max(a, b, d))}.` },
      { text: `**(d) The weight of book value**\nYes. A seller of ${c.trade} is worth what it earns. Brand, customers and skill are hardly in its books, and old assets stand there at old prices. Book value would deserve the highest weight for a bank or another lender, as its loans and bonds stand in the books near their market value. For such firms, EBITDA has no meaning at all.` },
      { text: '**(e) What it cannot tell**\nMultiples compare with other shares at today’s prices. If the whole trade is priced too high or too low, the result is so as well. They also hide what growth and risk are taken for granted. A forecast of free cash flow would be a check. The weights are a judgement, and other weights would give another figure within the range.' },
    ],
    guide: [
      step(1, `${oddName} left out, with the reason`),
      step(1, `Special gain taken out: earnings of ${inr(eps)} a share`),
      step(1, `Value by earnings of ${inr(a)} and by book value of ${inr(d)}`),
      step(1, `Value by the whole firm of ${inr(b)}, after loans and cash`),
      step(1, `Weighted value of ${inr(value)}; price ${where} it by ${inr(gap)}`),
      step(1, 'Low weight of book value explained, and lenders named as the other case'),
      step(1, 'Limit named: multiples carry over the mood of the market'),
    ],
    watch: [
      'Two repairs come before any average: one in the list of companies, one in the earnings.',
      'The second multiple is one of the whole firm. Do not multiply it with a figure for one share.',
      'A weighted value looks exact. Show the range of the three values beside it.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const fit = (s.prompt.tables?.[0]?.rows ?? []).filter((r) => /like growth|Like growth|Like size/.test(r[4] ?? ''));
  const mean = (i: number) => tidy(sum(fit.map((r) => cellNumber(r[i]))) / fit.length);
  const eps = grab(s, /Earnings per share: ₹ ([\d,]+)/) - grab(s, /includes ₹ ([\d,]+)/);
  const [ebitda, debt, cash, shares, book, quote] = [/gain: ₹ ([\d,]+) crore/, /Loans: ₹ ([\d,]+)/, /Cash: ₹ ([\d,]+)/, /Shares: (\d+) crore/, /Book value: ₹ ([\d,]+)/, /trades at ₹ ([\d,]+)/].map((re) => grab(s, re)) as [number, number, number, number, number, number];
  const w = [/weight of (\d+)%/, /earnings, (\d+)%/, /firm and (\d+)%/].map((re) => grab(s, re));
  const three = [tidy(eps * mean(1)), tidy((ebitda * mean(2) - debt + cash) / shares), tidy(book * mean(3))];
  const value = near(sum(three.map((v, i) => (v * at(w, i)) / 100)));
  return fit.length === 3 && (s.answer[2]?.text ?? '').includes(`**${side(quote, value)}** this`) && s.guide.length === 7
    && agrees(s, { pe: at(three, 0), ev: at(three, 1), pb: at(three, 2), value, gap: Math.abs(quote - value) });
}

export const peersUnit = unitsFor('V20')(2, 'Four companies as a yardstick', 'A firm to leave out, a gain to take out, three multiples, a weighted value against the price, and the limits of the method', { build: patient(build, 60_000), verify });
