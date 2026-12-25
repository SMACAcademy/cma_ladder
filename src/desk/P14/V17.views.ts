/** V17.d4: a case of words. The stage of an industry with its signs, and three views from an investment committee, each to be judged. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Trade { name: string; story: string; stage: string; signs: string; next: string }
const TRADES: readonly Trade[] = [
  { name: 'home solar panels', story: 'Sales grew by 38%, 52% and 71% in the last three years. The economy grew by 7% a year. Orders wait for four months, and the four makers earn margins of 24%. Two large groups have announced that they will enter.', stage: 'rapid growth', signs: 'growth speeds up each year, demand is ahead of capacity, and margins are high as there are few rivals', next: 'New firms will come in, drawn by the margins. Growth stays high for a time, but margins are likely to fall first. This is the step to mature growth.' },
  { name: 'online learning', story: 'Sales grew by 34%, 25% and 18% in the last three years. The economy grew by 7% a year. Thirty firms are in the market, prices have been cut twice, and the average margin has fallen from 20% to 13%.', stage: 'mature growth', signs: 'growth is still above that of the economy but slows each year, and many rivals press prices and margins', next: 'Growth will come down towards that of the economy. Weak firms will leave or be bought, and control of cost will decide.' },
  { name: 'packed tea', story: 'Sales grew by 6%, 8% and 7% in the last three years, and the economy grew by 7% a year. Nearly all homes buy packed tea. The brands are much alike, and the firms with the lowest cost earn best.', stage: 'stable maturity', signs: 'sales grow about as fast as the economy, the market is full, goods are alike, and cost decides', next: 'This stage can last for decades. The dangers are a change of taste, a substitute or a price war. The chance is a new use or a new kind of tea.' },
  { name: 'printed school atlases', story: 'Sales fell by 4%, 9% and 13% in the last three years, while the economy grew by 7% a year. Schools turn to maps on screens. Two of nine printers have closed.', stage: 'decline', signs: 'sales fall while the economy grows, a substitute takes customers away, and firms leave', next: 'Sales will go on shrinking. Some firms may still earn well for years with old plants and few rivals, if they stop investing and pay their cash out.' },
  { name: 'flying taxis', story: 'Five young firms have built trial machines. Only a few have been sold. All five lose money, and their owners have put in fresh funds three times. Rules for flights over cities are still being written.', stage: 'pioneering stage', signs: 'there are hardly any sales, research eats the money, and nobody knows which design will win', next: 'If rules and prices allow it, demand may grow fast. Most of the five firms may not live to see it.' },
];

interface View { say: string; verdict: string; reason: string; look: string }
const VIEWS: readonly View[] = [
  { say: 'The economy will grow well, so every share is a good holding.', verdict: 'Wrong', reason: 'Trades do not follow the economy to the same degree. Trucks and steel swing more than it, salt and medicines hardly at all. And good growth that all expect is already in the prices.', look: 'unlike swings of trades, and expected growth already in the prices' },
  { say: 'We wait until unemployment falls. Then we know that the upswing has begun.', verdict: 'Wrong', reason: 'The time people look for work turns late, months after output. Share prices tend to turn before output. To see a turn early, an analyst follows leading signs such as orders and building permits.', look: 'unemployment is a late sign, and leading signs are orders or permits' },
  { say: 'If the central bank cuts its rate, estimated values rise in two ways.', verdict: 'Right, as a rule', reason: 'Cheaper loans can lift sales and lower the interest of firms. And holders ask for a lower return, so each rupee of earnings is worth more. It fails if the cut comes because the economy is much weaker than was thought.', look: 'more profit and a lower required return, unless the cut is a sign of trouble' },
  { say: 'This is the best-run company in the trade, so its share cannot be too dear.', verdict: 'Wrong', reason: 'Quality belongs to the company, and dear or cheap to the price. If the price takes growth of 30% for granted and 20% comes, holders lose, though the company does well.', look: 'the price may already hold more than the company can deliver' },
  { say: 'The return on equity went up from 15% to 20%, so the managers do better work.', verdict: 'Not proved', reason: 'The return has three drivers: margin, turnover of assets, and assets for each rupee of equity. Only the first two show better work. If the third has risen, the gain was bought with debt and risk.', look: 'three drivers, of which borrowing is no sign of better work' },
  { say: 'Past earnings grew by 18% a year for five years, so we put 18% into the forecast for ten more.', verdict: 'Wrong', reason: 'No firm outgrows its market for ever, and high returns draw rivals. Growth also has to be paid for: kept share of profit times return on equity is the limit without new funds. The forecast should let growth fall step by step.', look: 'limits of the market, of rivals and of own funds' },
  { say: 'Two analysts came to ₹ 300 and ₹ 420 for the same share. One of them must have miscalculated.', verdict: 'Wrong', reason: 'An intrinsic value is an estimate. Another view on growth, margin or the required return gives another figure, without a slip in the sums. The useful question is which assumption makes the difference.', look: 'other assumptions lead to other estimates' },
  { say: 'For a trade that swings, a low multiple of this year’s earnings can be a warning.', verdict: 'Right', reason: 'At the top of a boom, earnings are far above average, so price ÷ earnings is low. The market expects them to fall. Earnings of an average year give the better base.', look: 'boom earnings make the multiple look low' },
];

function build(rng: Rng): DeskSheet {
  const t = rng.pick(TRADES);
  const three = rng.shuffle([...VIEWS]).slice(0, 3);
  const letter = (i: number) => 'bcd'.charAt(i);
  return {
    prompt: {
      text: `The investment committee of a trust talks about ${t.name}. The secretary has noted: “${t.story}”\n\n(a) At which stage of its life is this industry? Name two signs from the note, and say what is likely to come next (2½ marks).\n\nThree members then give their views on shares in general:\n${three.map((v, i) => `(${letter(i)}) “${v.say}”`).join('\n')}\n\nFor each view, say whether it is right and give your reasons (1½ marks each).`,
    },
    conventions: ['Three or four sentences for each part are enough.'],
    checkpoints: [],
    answer: [
      { text: `**(a) Stage: ${t.stage}**\n**Signs:** ${t.signs}.\n**What comes next:** ${t.next}` },
      ...three.map((v, i) => ({ text: `**(${letter(i)}) ${v.verdict}.** ${v.reason}` })),
    ],
    guide: [
      step(0.5, `Stage named: ${t.stage}`),
      step(1, 'Two signs from the note, compared with the growth of the economy or of earlier years'),
      step(1, 'A likely next step, with a reason'),
      ...three.flatMap((v, i) => [step(0.5, `View (${letter(i)}): ${v.verdict.toLowerCase()}`), step(1, `View (${letter(i)}), reasons: ${v.look}`)]),
    ],
    watch: [
      'Use the figures of the note. A definition of all five stages earns nothing here.',
      'Give the verdict on each view first, then the reasons.',
      'The stages have no fixed length. So say “likely” and not “will”.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const t = TRADES.find((x) => s.prompt.text.includes(x.story));
  const used = VIEWS.filter((v) => s.prompt.text.includes(v.say));
  return t !== undefined && used.length === 3 && s.checkpoints.length === 0 && s.answer.length === 4 && s.guide.length === 9
    && (s.answer[0]?.text ?? '').includes(t.stage) && used.every((v) => s.answer.some((a) => a.text.includes(v.reason) && a.text.includes(`${v.verdict}.**`)));
}

export const viewsUnit = unitsFor('V17')(4, 'A committee talks about shares', 'The stage of an industry with its signs and its likely future, and three views on shares, each judged with reasons', { build, verify });
