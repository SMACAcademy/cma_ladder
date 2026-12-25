/** V26.d4: a case of words. Four claims from advertisements and meetings; for each a verdict, its ground, and what to ask for. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

const PLACES = ['a savers’ club in Nashik', 'a teachers’ society in Kochi', 'a housing society in Bhopal', 'a savers’ club in Guwahati', 'a staff union in Coimbatore'] as const;

interface Claim {
  tell: string;
  verdict: string;
  ground: string;
  ask: string;
  look: string;
}
const CLAIMS: Claim[] = [
  { tell: '“Our fund has made 24% a year in the last three years. The market made only 15%.” The three years began on the lowest day of a slump.', verdict: 'The claim **may be right and still mislead**.', ground: 'The starting day was picked. A fund with a high beta gains more than the market from any low point, without skill.', ask: 'All **rolling periods of three years** in the longest record there is, and the beta.', look: 'a starting day that was picked, and rolling returns as the cure' },
  { tell: '“We beat the index by a full point.” The index that is shown is the price index.', verdict: 'The comparison is **not fair**.', ground: 'The fund keeps the dividends of its shares. A price index leaves them out, and this alone is worth more than a point in many years.', ask: 'The return of the **total return index** over the same days.', look: 'dividends missing in the price index' },
  { tell: '“Every one of the eight funds of our house is ahead of its benchmark over ten years.” Five other funds have been closed or merged in this time.', verdict: 'The record is **too good to be true**.', ground: 'The losers have been taken off the list. Ten years ago nobody could know which funds would live.', ask: 'The results of **all funds that existed at the start**, closed ones included.', look: 'closed funds left out of the record' },
  { tell: '“Our expense ratio is among the lowest, so you keep nearly everything.” The fund replaces its portfolio four times a year.', verdict: 'The claim tells **half of the truth**.', ground: 'Each replacement means a sale and a purchase. These costs also come out of the assets and can exceed the expense ratio.', ask: 'The **portfolio turnover ratio** and the costs of dealing in rupees.', look: 'costs of trading beside the expense ratio' },
  { tell: '“This index fund is the best in its class. Last year it even beat its index by 0.3 points.”', verdict: 'This is **no reason to praise it**.', ground: 'An index fund should follow its index. A lead shows that the portfolio differed from the index, and next year it can turn into a lag.', ask: 'The **tracking error** and the tracking difference over several years.', look: 'closeness and not a lead as the aim of an index fund' },
  { tell: '“You pay us for active management.” For six years the fund has moved with its index almost day by day, at an expense ratio of 1.9%.', verdict: 'The holders pay for work that is **hardly done**.', ground: 'With so small a tracking error the portfolio is nearly the index. After costs it has to lag behind an index fund.', ask: 'The **tracking error**, and by how much the holdings differ from the index.', look: 'an index fund at the price of an active one' },
  { tell: '“Fund K is much better than fund L: 16% against 8% last year.” K holds shares of small firms, L holds bonds of three years.', verdict: 'The two **cannot be compared** in this way.', ground: 'They serve different goals and carry different risks. In the next slump the order can be turned round.', ask: 'The lead of each fund over **its own benchmark**, and the largest fall.', look: 'different categories and risks' },
  { tell: '“Our NAV never moved in the two weeks of the panic. That shows how safe our portfolio is.” A quarter of it is in shares that have not been traded for two months.', verdict: 'The calm is **a sign of danger**.', ground: 'The values were not renewed. A price older than 30 calendar days may not be used, and those who left were paid too much, at the cost of those who stayed.', ask: 'How each of these shares was **valued**, by whom, and how they could be sold.', look: 'values that were not renewed' },
];

function build(rng: Rng): DeskSheet {
  const place = rng.pick(PLACES);
  const four = rng.shuffle([...CLAIMS]).slice(0, 4);
  const letter = (i: number) => 'abcd'.charAt(i);
  return {
    prompt: {
      text: `You speak on mutual funds before ${place}. The members have brought four claims from leaflets and talks. What the members have found out themselves stands behind the claim.\n${four.map((x, i) => `(${letter(i)}) ${x.tell}`).join('\n')}\n\nTake each claim in turn. Give your verdict, its ground, and the figure or fact that the members should ask for.\n\nThen explain in a few sentences why a good fund for the asset management company need not be a good fund for the holder.`,
    },
    conventions: ['No figures have to be worked out.'],
    checkpoints: [],
    answer: [
      ...four.map((x, i) => ({ text: `**(${letter(i)})**\n- **Verdict:** ${x.verdict}\n- **Ground:** ${x.ground}\n- **Ask for:** ${x.ask}` })),
      { text: '**Company and holder**\nThe company earns a part of net assets, whether the units rise or fall. So it likes funds that are large and easy to sell: a fashionable idea, a good rank last year, a new name. The holder earns the return after all costs, and only for the time the units are held. A fund that has grown too large for its market, or was sold to people who will leave in the first slump, is good business and a poor investment. The two meet where a long and steady record brings the money in, and where the pay of the manager hangs on results over several years.' },
    ],
    guide: [
      ...four.flatMap((x, i) => [step(0.5, `Claim (${letter(i)}): a clear verdict`), step(1, `Claim (${letter(i)}): ${x.look}, and what to ask for`)]),
      step(1, 'Company and holder: income by size against return after costs'),
    ],
    watch: ['A claim can be true and still mislead. Say which of the two you mean.', 'Name a figure that would settle the matter. “More information” is too little.', 'Do not say that a fund is bad only because its leaflet is.'],
  };
}

function verify(s: DeskSheet): boolean {
  const used = CLAIMS.filter((x) => s.prompt.text.includes(x.tell));
  return used.length === 4 && s.checkpoints.length === 0 && s.answer.length === 5 && s.guide.length === 9
    && used.every((x) => s.answer.some((a) => a.text.includes(x.verdict) && a.text.includes(x.ground) && a.text.includes(x.ask)) && s.guide.some((g) => g.text.includes(x.look)));
}

export const theoryUnit = unitsFor('V26')(4, 'Four claims about funds', 'A verdict, its ground and the question to ask for four claims on returns, benchmarks, costs and values; and why company and holder may want different things', { build, verify });
