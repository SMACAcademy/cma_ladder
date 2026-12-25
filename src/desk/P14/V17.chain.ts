/** V17.d1: a whole question. From the growth of the economy to the sales of an industry and of one company, its earnings per share, a multiple from like firms, and an estimate for a weak year. */
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { amount, at, cr, crore, dec, grab, inCrore, near, paisa, paise, patient, side, tidy } from './V17.kit';
import { agrees, figure, inr, printed, step, unitsFor } from './kit';

const CASTS = [
  { firm: 'Himgiri Tractors Ltd', goods: 'tractors', like: ['Bhoomi Harvesters Ltd', 'Annadata Ploughs Ltd'], unlike: 'Vyom Drones Ltd', odd: 'makes drones for farms', gain: 'a new model has been well received' },
  { firm: 'Gatiman Trucks Ltd', goods: 'trucks', like: ['Rathyatra Buses Ltd', 'Bharvahak Trailers Ltd'], unlike: 'Tarang Batteries Ltd', odd: 'makes batteries for electric cars', gain: 'a second plant has been opened' },
  { firm: 'Shilpa Tiles Ltd', goods: 'floor tiles', like: ['Prastar Granite Ltd', 'Mridul Ceramics Ltd'], unlike: 'Sukshma Chips Ltd', odd: 'makes ceramic parts for computers', gain: 'forty new dealers have signed' },
  { firm: 'Vayu Coolers Ltd', goods: 'air conditioners', like: ['Shital Fridges Ltd', 'Dhavak Washers Ltd'], unlike: 'Megha Cloud Ltd', odd: 'sells software that controls cooling', gain: 'a rival has left the market' },
  { firm: 'Dridha Cement Ltd', goods: 'cement', like: ['Setu Concrete Ltd', 'Aadhar Bricks Ltd'], unlike: 'Navya Panels Ltd', odd: 'makes solar roofs', gain: 'a new kiln has started' },
] as const;

function build(rng: Rng): DeskSheet | null {
  const c = rng.pick(CASTS);
  const g = rng.pick([6, 7, 8]);
  const pull = rng.pick([1.5, 2]);
  const weak = rng.pick([1, 2, 3]);
  const industry = rng.pick([8000, 10_000, 12_500, 15_000, 20_000, 25_000]);
  const share0 = rng.pick([10, 12, 15]);
  const share1 = share0 + 1;
  const now = (industry * share0) / 100;
  const forecast = (growth: number) => tidy((industry * (1 + (growth * pull) / 100) * share1) / 100);
  const sales = forecast(g);
  const low = forecast(weak);
  const vary = rng.pick([55, 60, 65]);
  const interest = rng.step(10, 40, 2);
  const shares = rng.pick([4, 5, 6, 8, 10]);
  const eps = near((sales * rng.int(4, 14)) / 100 / shares);
  const pat = eps * shares;
  const contribution = tidy(sales * (1 - vary / 100));
  const fixed = tidy(contribution - interest - pat / 0.75);
  const after = (s: number) => tidy((s * (1 - vary / 100) - fixed - interest) * 0.75);
  const [eps0, epsLow] = [paisa(after(now) / shares), paisa(after(low) / shares)];
  const multiples = rng.pick([[14, 16], [15, 17], [12, 14], [16, 18], [13, 15]]);
  const fair = (at(multiples, 0) + at(multiples, 1)) / 2;
  const likeEps = [rng.int(12, 40), rng.int(20, 70)];
  const likePrice = likeEps.map((e, i) => e * at(multiples, i));
  const oddEps = rng.int(8, 20);
  const oddMultiple = rng.pick([38, 42, 45]);
  const lowMultiple = fair - rng.pick([3, 4]);
  const value = eps * fair;
  const lowValue = near(epsLow * lowMultiple);
  const quote = near((value * rng.pick([78, 84, 88, 92, 108, 114, 120])) / 100 / 5) * 5;
  const margin = pat / sales;
  if (sales % 1 !== 0 || pat % 3 !== 0 || fixed < 0.1 * sales || fixed > 0.32 * sales || tidy(fixed * 10) % 1 !== 0 || margin < 0.04 || margin > 0.14 || eps0 < 5 || eps > 90 || epsLow < 4 || epsLow >= eps0 * 1.25 || Math.abs(quote - value) < 10 || Math.abs(quote - lowValue) < 10 || lowValue >= quote) return null;
  if (Math.abs((epsLow * lowMultiple) % 1 - 0.5) < 0.02) return null;
  const salesUp = (sales / now - 1) * 100;
  const epsUp = (eps / eps0 - 1) * 100;
  const where = side(quote, value);
  const col = (s: number) => [s, tidy((s * vary) / 100), tidy(s * (1 - vary / 100)), fixed, interest, tidy(after(s) / 0.75), tidy(after(s) / 3), after(s)];
  const [x0, x1, x2] = [col(now), col(sales), col(low)];
  const lines = ['Sales', `Less: Variable cost (${vary}%)`, '**Contribution**', 'Less: Fixed cost', 'Less: Interest', '**Profit before tax**', 'Less: Tax at 25%', '**Profit after tax**'];
  return {
    prompt: {
      text: `An analyst prepares a report on ${c.firm}, which makes ${c.goods}.\n- **Economy:** growth of ${g}% is expected for next year.\n- **Industry:** sales of ${c.goods} have for long moved ${pull} times as much as the economy, up and down. This year the industry sold for ${crore(industry)}.\n- **Company:** its share of these sales is ${share0}% this year. It is expected to be ${share1}% next year, as ${c.gain}. Variable cost is ${vary}% of sales. Fixed cost of ${crore(fixed)} and interest of ${crore(interest)} will not change. Tax is 25% of profit. There are ${shares} crore shares.\n\nThe share trades at ${inr(quote)}. The table at the end shows prices of other companies.\n\n(a) Forecast the sales of the industry and of the company for next year.\n(b) Set out the profit and the earnings per share of this year and of next year. Why do earnings grow so much faster than sales?\n(c) Choose a multiple from the table, with your reason, and estimate the value of a share.\n(d) Suppose the economy grows by only ${weak}% and the market then pays ${lowMultiple} times earnings. The share of the market is still ${share1}%. What is the estimate now?\n(e) What should the report conclude on the price of ${inr(quote)}? Name the two inputs that matter most.`,
      tables: [{
        head: ['Company', 'Business', 'Expected growth of earnings', 'Price (₹)', 'Expected earnings per share (₹)'],
        rows: [
          [c.like[0], 'Same customers, like risk', '9% to 10%', cr(at(likePrice, 0)), String(at(likeEps, 0))],
          [c.like[1], 'Same customers, like risk', '9% to 11%', cr(at(likePrice, 1)), String(at(likeEps, 1))],
          [c.unlike, `It ${c.odd}`, '30%', cr(oddEps * oddMultiple), String(oddEps)],
        ],
      }],
    },
    conventions: ['Ignore changes in selling prices and stocks.', 'Take the plain average of the multiples that you use.', 'Where they do not come out even, show earnings per share to two decimal places and values to the nearest rupee.'],
    checkpoints: [
      inCrore('sales', 'Sales of the company next year', sales, 'First let the industry grow, then take the share of next year.'),
      inCrore('pat', 'Profit after tax of next year', pat, 'Variable cost moves with sales. Fixed cost and interest stay.', (o) => ((o.sales ?? 0) * (1 - vary / 100) - fixed - interest) * 0.75),
      amount('eps', 'Expected earnings per share', eps, 'Divide the profit after tax by the number of shares.', (o) => (o.pat ?? 0) / shares),
      amount('value', 'Estimated value of a share', value, 'Which of the three companies are like this one?', (o) => (o.eps ?? 0) * fair),
      amount('low', 'Estimated value in the weak year', lowValue, 'Go through all steps again with the lower growth, then use the lower multiple.', undefined, 0.002),
    ],
    answer: [
      {
        text: `**(a) Sales**\nIndustry: growth of ${g}% × ${pull} = ${cr(g * pull)}%. ${crore(industry)} × ${cr(1 + (g * pull) / 100, 3)} = ${crore(industry * (1 + (g * pull) / 100))}.\nCompany: ${share1}% of this = **${crore(sales)}**, against ${crore(now)} this year.`,
      },
      {
        text: '**(b) Earnings per share**',
        tables: [{
          caption: 'Profit of three years (₹ crore)',
          head: ['Line', 'This year', 'Next year', `Next year, growth ${weak}% (for part d)`],
          rows: [
            ...lines.map((l, i) => [l, ...[x0, x1, x2].map((x) => (l.startsWith('**') ? `**${cr(at(x, i), 3)}**` : cr(at(x, i), 3)))]),
            ['**Earnings per share (₹)**', `**${dec(eps0, 2)}**`, `**${eps}**`, `**${dec(epsLow, 2)}**`],
          ],
        }],
      },
      { text: `Sales grow by ${dec(salesUp, 1)}%, earnings per share by ${dec(epsUp, 1)}%. Fixed cost and interest do not grow, so each further rupee of sales leaves ${100 - vary} paise before tax. The same works the other way in a bad year.` },
      { text: `**(c) Multiple and value**\n${c.like[0]}: ${cr(at(likePrice, 0))} ÷ ${at(likeEps, 0)} = ${at(multiples, 0)} times. ${c.like[1]}: ${cr(at(likePrice, 1))} ÷ ${at(likeEps, 1)} = ${at(multiples, 1)} times.\n${c.unlike} trades at ${oddMultiple} times, but it ${c.odd} and is expected to grow by 30%. Its growth and risk are of another kind, so it is left out.\nMultiple: (${at(multiples, 0)} + ${at(multiples, 1)}) ÷ 2 = ${fair}. Value: ${inr(eps)} × ${fair} = **${inr(value)}**.` },
      { text: `**(d) Weak year**\nIndustry growth ${weak}% × ${pull} = ${cr(weak * pull)}%, so the company sells for ${crore(low)}. Earnings per share are ${paise(epsLow)}, as the last column of (b) shows. Value: ${paise(epsLow)} × ${lowMultiple} = **${inr(lowValue)}**.\nA lower profit meets a lower multiple. So the estimate falls by ${dec((1 - lowValue / value) * 100, 0)}%, though sales are only ${dec((1 - low / sales) * 100, 0)}% lower.` },
      {
        text: [
          '**(e) Conclusion**',
          where === 'below'
            ? `At ${inr(quote)}, the share is priced ${inr(value - quote)} **below** the main estimate, but ${inr(quote - lowValue)} above that for a weak year. The gap may be no more than the reward for this risk. It does not prove that the market is wrong.`
            : `At ${inr(quote)}, the share is priced ${inr(quote - value)} **above** the main estimate, and ${inr(quote - lowValue)} above that for a weak year. The price already takes a better year for granted than the analyst does.`,
          `**Growth of the economy** matters most: it moves sales ${pull} times, profit still more, and the multiple as well. Next comes the **multiple**: one point more or less changes the value by ${inr(eps)}. The higher share of the market also needs a check, as it rests on one event.`,
          'The report should give both figures, say how likely each case is, and leave the decision to the reader.',
        ].join('\n'),
      },
    ],
    guide: [
      step(1, `Industry growth from that of the economy, and sales of the company of ${crore(sales)}`),
      step(1, `Statement of both years with fixed cost and interest unchanged, profit after tax of ${crore(pat)}`),
      step(1, `Earnings per share of ${paise(eps0)} and ${inr(eps)}, and fixed cost as the reason for the faster growth`),
      step(0.5, `Reason for leaving out ${c.unlike}: other growth and risk`),
      step(1, `Multiple of ${fair} and value of ${inr(value)}`),
      step(1, `Weak year worked through all steps: value of ${inr(lowValue)}`),
      step(1, `Conclusion that the price lies ${where} the main estimate and above that of the weak year`),
      step(0.5, 'Growth and multiple named as the inputs that matter most'),
    ],
    watch: [
      `The industry grows ${pull} times as fast as the economy. The company grows faster still, as its share of the market rises.`,
      'Fixed cost is a sum in rupees. Do not let it grow with sales.',
      'All multiples in the table are on expected earnings. So use the earnings of next year, and not those of this year.',
      `In (d), both the earnings and the multiple change.`,
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const share = grab(s, /expected to be (\d+)% next/) / 100;
  const base = grab(s, /industry sold for ₹ ([\d,]+) crore/) * share;
  const pull = grab(s, /moved ([\d.]+) times/) / 100;
  const keep = 1 - grab(s, /Variable cost is (\d+)%/) / 100;
  const load = grab(s, /Fixed cost of ₹ ([\d,.]+) crore/) + grab(s, /interest of ₹ ([\d,.]+) crore/);
  const shares = grab(s, /There are (\d+) crore shares/);
  const per = (growth: number) => ((base * (1 + growth * pull) * keep - load) * 3) / 4 / shares;
  const like = (s.prompt.tables?.[0]?.rows ?? []).filter((r) => r[2] !== '30%');
  const fair = like.reduce((x, r) => x + figure(s, r[0] as string, 3) / (printed(s, r[0] as string, 4)[0] ?? NaN), 0) / like.length;
  const eps = tidy(per(grab(s, /growth of (\d+)% is expected/)));
  const low = near(paisa(per(grab(s, /grows by only (\d+)%/))) * grab(s, /then pays (\d+) times/));
  const quote = grab(s, /trades at ₹ ([\d,]+)/);
  return like.length === 2 && t.includes('(e)') && (s.answer[5]?.text ?? '').includes(`**${quote > eps * fair ? 'above' : 'below'}** the main estimate`)
    && agrees(s, { sales: tidy(base * (1 + grab(s, /growth of (\d+)% is expected/) * pull)), pat: tidy(eps * shares), eps, value: tidy(eps * fair), low });
}

export const chainUnit = wholeQuestion(unitsFor('V17')(1, 'From the economy to one share', 'Growth, industry sales, a profit forecast, earnings per share, a multiple from like firms, a weak year and a reasoned conclusion', { build: patient(build, 2000), verify }));
