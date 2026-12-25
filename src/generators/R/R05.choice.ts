/** R05: which of four strategies does best at a forecast price, and between which prices one beats another. */
import type { Template } from '../api';
import type { Rng } from '../rng';
import { computedTextTemplate, err, patiently, pickPerson, pickShare, rs, twoMarks, way } from './R04.shared';
import { BOARD_NOTE, NAME, STRIP, legsOf, netPremium, payOff, pickBoard, quotes, readBoard, resultAt, type Mix } from './R05.shared';
import { intro } from './R05.swings';

const SETS: readonly (readonly [Mix, Mix, Mix, Mix])[] = [
  ['straddle', 'strangle', 'strip', 'strap'], ['straddle', 'bullCalls', 'bearPuts', 'butterfly'], ['strangle', 'bullPuts', 'bearCalls', 'butterfly'], ['strap', 'bullCalls', 'butterfly', 'straddle'], ['strip', 'bearPuts', 'butterfly', 'strangle'],
];
const MIXES = Object.keys(NAME) as Mix[];
const where = (m: Mix) => (m === 'straddle' || m === 'strip' || m === 'strap' ? 'at the middle price' : m === 'butterfly' ? 'at all three prices' : 'at the outer prices');
const read = (text: string): Mix[] => [...text.matchAll(/^- (.+?),/gm)].map((x) => MIXES.find((m) => NAME[m] === x[1]) as Mix);

const best = computedTextTemplate({
  id: 'R05.best-of-four-at-a-forecast-price',
  conceptId: 'c8',
  difficulty: 'complex',
  build: patiently((rng: Rng) => {
    const b = pickBoard(rng);
    if (b === null) return null;
    const four = rng.shuffle(rng.pick(SETS));
    const e = b.spot + rng.pick([0, 0, 1, -1, 1, -1]) * rng.step(10, 90, 5);
    const res = four.map((m) => resultAt(legsOf(m, b), e));
    const pays = four.map((m) => payOff(legsOf(m, b), e));
    const order = [...res].sort((x, y) => y - x);
    if ((order[0] as number) - (order[1] as number) < 3) return null;
    const right = res.indexOf(order[0] as number);
    const topPay = pays.indexOf(Math.max(...pays));
    const key = topPay !== right ? topPay : res.indexOf(order[1] as number);
    const who = pickPerson(rng);
    return {
      text: `${intro(pickShare(rng), b)} ${who} expects the share to cost ${rs(e)} at expiry and compares four strategies, each set up once:\n${four.map((m) => `- ${NAME[m]}, ${where(m)}`).join('\n')}\n\nWhich one has the best result per share if the forecast is right?`,
      tables: [quotes(b)],
      conventions: [...(four.some((m) => m === 'strip' || m === 'strap') ? [STRIP] : []), ...(four.includes('strangle') ? ['The strangle has the put at the lower price and the call at the higher one.'] : []), ...(four.includes('butterfly') ? ['The butterfly is bought: one call each at the two outer prices is bought, two calls at the middle price are written.'] : []), BOARD_NOTE],
      hints: ['Find for each strategy the pay-off at this price and its net premium.'],
      working: four.map((m, i) => {
        const net = netPremium(legsOf(m, b));
        return { title: NAME[m], text: `Pay-off ${rs(pays[i] as number)}, net premium ${net >= 0 ? `${rs(net)} paid` : `${rs(-net)} received`}: ${rs(res[i] as number)}` };
      }),
      explanation: `${NAME[four[right] as Mix]}, with ${way(res[right] as number)} a share. This holds for one forecast only. If the share ends elsewhere, the order changes.`,
      correct: NAME[four[right] as Mix],
      errors: four.flatMap((m, i) => (i === right ? [] : [err(NAME[m], i === topPay ? 'Chose the highest pay-off.' : 'Did not work out all four results.', i === topPay ? `Its premiums are higher too. The result is ${rs(res[i] as number)} a share.` : `It ends with ${way(res[i] as number)} a share.`, i === key ? true : undefined)])),
    };
  }, 100),
  check(q) {
    const b = readBoard(q);
    const e = Number((/share to cost ₹ ([\d,]+) at expiry/.exec(q.prompt.text)?.[1] ?? 'NaN').replace(/,/g, ''));
    const four = read(q.prompt.text);
    const res = four.map((m) => resultAt(legsOf(m, b), e));
    return NAME[four[res.indexOf(Math.max(...res))] as Mix];
  },
});

export const choiceTemplates: Template[] = [best].map((t) => twoMarks(t as Template));
