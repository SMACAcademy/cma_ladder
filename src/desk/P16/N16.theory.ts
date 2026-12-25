/** N16.d5: a case without figures. Which forecasts a decision needs, then the limits of past figures, a method for the case, or how a forecast is kept honest. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { unitsFor } from './kit';
import { guidePart, listPart, sevenPoints, type Part } from './N16.kit';

interface Case {
  firm: string;
  story: string;
  plan: string;
  /** Goods as the firm sells them. */
  goods: string;
  /** Something that moves the whole trade. */
  trade: string;
  /** What decides the firm's own share. */
  own: string;
  /** A cost that will move. */
  cost: string;
  /** Where the money should come from. */
  money: string;
  /** Season of the goods, and the odd year in the records. */
  season: string;
  odd: string;
  /** The change that no old figure knows. */
  change: string;
  /** What the boss says. */
  wish: string;
}
const CASES: Case[] = [
  { firm: 'Suvarnika Tiles', story: 'has made floor tiles for eleven years', plan: 'a second kiln', goods: 'tiles', trade: 'the state plans to cut its support for new houses', own: 'two builders take half of the tiles, and one of their contracts ends soon', cost: 'gas for the kilns is to be priced by the month instead of the year', money: 'profits of the next two years and a loan that the bank has not yet promised', season: 'Hardly any floors are laid in the rainy months', odd: 'in one year, the works stood still for ten weeks after a fire', change: 'a new kind of floor made of plastic has just come to market', wish: '“I need a forecast that shows the kiln is worth it.”' },
  { firm: 'Sindhuja Boats', story: 'has run ferries to three islands for nine years', plan: 'a fourth ferry', goods: 'tickets', trade: 'the government wants to limit the number of visitors on the islands', own: 'a rival line has halved its fares on the same route', cost: 'diesel is dear, and crews ask for higher pay', money: 'cash in hand and a share issue to the staff', season: 'In the monsoon, only islanders travel', odd: 'one summer was lost to a storm that destroyed a pier', change: 'a bridge to the largest island will open in two years', wish: '“Show me full ships, or the staff will not buy shares.”' },
  { firm: 'Hemlata Creamery', story: 'has made ice cream for a dozen years', plan: 'a cold store in a second town', goods: 'ice cream', trade: 'the tax on sweet foods may rise', own: 'three supermarkets decide each spring how much shelf space the firm gets', cost: 'milk is dearest in the very months in which most ice cream is made', money: 'an unused credit line and what the supermarkets still owe', season: 'Two thirds of the year’s sales come from March to June', odd: 'one year has a double entry of all sales of May', change: 'more and more customers order from home through an app', wish: '“Take last year and add a fifth, as every year.”' },
  { firm: 'Aaranya Tents', story: 'has let tents for weddings and fairs for ten years', plan: 'a hall with a fixed roof', goods: 'bookings', trade: 'families in the region spend less on large weddings since crops failed', own: 'most bookings come through four wedding planners', cost: 'wages for helpers go up with the new minimum pay', money: 'deposits of customers and the sale of old tents', season: 'Weddings are held on lucky days, which fall in other weeks each year', odd: 'for one season, all gatherings were forbidden', change: 'the town is building a public hall that anyone may rent', wish: '“My feeling has always been right, so why count?”' },
];

const kinds = (x: Case): Part => ({
  ask: `(a) Name four kinds of business forecast that the firm needs before it decides on ${x.plan}. Say for each what it would look at in this case. (4 marks)`,
  title: '(a) Four forecasts for one decision',
  points: [
    `**General business forecast.** It looks at the surroundings that all firms of the trade share. Here, ${x.trade}. The firm cannot change this, but it must know what it would mean.`,
    `**Demand and sales forecast.** It asks what the market will want, and how much of it the firm itself can sell. In this case, ${x.own}. Past sales of ${x.goods} are the start, but this fact must be added.`,
    `**Accounting forecast.** It estimates the costs of the coming years. In the case, ${x.cost}. A plan that uses today’s costs may look better than it is.`,
    `**Capital forecast.** It shows which money will be at hand, and when. The firm counts on ${x.money}. If a part of this comes late, ${x.plan} cannot be paid for on time.`,
  ],
  guide: [`General business: ${x.trade}`, `Demand and sales: ${x.own}`, `Costs: ${x.cost}`, `Capital: ${x.money}`],
});

const SECOND: Record<'limits' | 'method' | 'honest', (x: Case) => Part> = {
  limits: (x) => ({
    ask: '(b) A trainee has laid a straight line through all yearly sales and carries it on for ten years. Give three reasons why this forecast must not decide the matter alone, and recommend what to do instead. (3 marks)',
    title: '(b) Limits of the line',
    points: [
      `**One year in the records is not usual.** The records say that ${x.odd}. This year pulls the line in a wrong direction. It must be corrected or left out, and the reason written down.`,
      `**The causes will not stay the same.** In the case, ${x.change}. The old figures know little or nothing of this. A line only repeats the past, so somebody must judge how strong the new force will be.`,
      `**Ten years are far away.** Errors grow with the distance. The firm should make a low, a middle and a high forecast and see whether ${x.plan} would still pay in the low one. If it does not, a smaller first step or a later start is the better decision.`,
    ],
    guide: [`Odd year in the records: ${x.odd}`, `New cause: ${x.change}`, 'Distance of ten years: a range, tested on the low case, and a recommendation'],
  }),
  method: (x) => ({
    ask: '(b) The firm has complete monthly sales for all these years. Recommend a way to forecast the next twelve months from them. Explain it in three steps that fit this case. (3 marks)',
    title: '(b) A forecast for the next twelve months',
    points: [
      `**Clean the figures first.** The records say that ${x.odd}. If this stays in, trend and season both come out wrong. The months are replaced by usual values or left out, with a note.`,
      `**Split trend and season.** ${x.season}. So one month cannot be compared with the next. A centred twelve-month average gives the trend. The monthly figures, compared with it, give the season. If the season has grown with the firm, it is multiplied, and otherwise added.`,
      `**Join them and add judgement.** The trend is carried on for a year and gets its season back. Then the firm asks people who know the market what the figures cannot know: ${x.change}. The correction is noted apart from the calculation, so that it can be checked later.`,
    ],
    guide: [`Clean the records: ${x.odd}`, `Centred twelve-month average, and season: ${x.season}`, `Trend and season joined, then judgement: ${x.change}`],
  }),
  honest: (x) => ({
    ask: `(b) The owner says: ${x.wish} Explain in three points how the firm can keep its forecast honest, and say what you recommend to the owner. (3 marks)`,
    title: '(b) An honest forecast',
    points: [
      `**A wish is not a forecast.** The sentence ${x.wish} tells the planner to stop asking what is likely. A forecast says what will probably happen. What the owner wants may be written down as a target, next to it and not in its place.`,
      `**Show what the figure rests on.** Method, years used and every correction by hand belong on the paper, for example that ${x.odd}. Then others can test the figure. Somebody who gains nothing from ${x.plan} should do this.`,
      `**Compare and learn.** Each month, forecast and sales of ${x.goods} are compared. If the errors go one way only, the forecast leans, and the method must change. I recommend that the owner decides on ${x.plan} only after a range from a low to a high forecast is on the table.`,
    ],
    guide: ['Forecast and target kept apart', `Method, data and corrections on paper: ${x.odd}`, `Errors watched for a lean, and a range before the decision on ${x.plan}`],
  }),
};

function build(rng: Rng): DeskSheet {
  const x = rng.pick(CASES);
  const [a, b] = [kinds(x), SECOND[rng.pick(['limits', 'method', 'honest'] as const)](x)];
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  return {
    prompt: {
      text: `${x.firm} ${x.story}. It thinks about ${x.plan}.\n\nThese facts are known:\n- ${cap(x.trade)}.\n- ${cap(x.own)}.\n- ${cap(x.cost)}.\n- The money is to come from ${x.money}.\n- ${x.season}.\n- In the sales records, ${x.odd}.\n- ${cap(x.change)}.\n\n${a.ask}\n${b.ask}`,
    },
    conventions: ['Give each point two or three sentences and link it to a fact of the case. No figures are needed.'],
    checkpoints: [],
    answer: [listPart(a), listPart(b)],
    guide: [...guidePart(a, 'a'), ...guidePart(b, 'b')],
    watch: [
      'Do not explain forecasting in general. Each point needs a fact from the list.',
      'The first two kinds are easily mixed up: one looks at the surroundings, the other at what the firm can sell.',
      'Finish part (b) with a clear recommendation.',
    ],
  };
}
export const theoryUnit = unitsFor('N16')(5, 'Which forecasts does a big decision need?', 'Four kinds of business forecast in a case, and the limits, the method or the honesty of a forecast from past sales', { build, verify: sevenPoints });
