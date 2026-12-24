/**
 * A66 figure templates: money from a rights issue, the price after it, the value of a right, reserves used for a bonus and for
 * partly paid shares, and sweat equity shares at fair value. Each `check` works the figure again from the printed question.
 */
import { drawInOrder, rightsValue, sweatEquityEntry, sweatEquityLimit } from '@/engine/accounting/shareCapital';
import type { Template } from '../api';
import type { Rng } from '../rng';
import { COUNT, RUPEES, amounts, err, figureTemplate, grab, money, rupees, val, valOr0 } from '../C/costing.shared';
import { nos, pickCompany, pickPerson, sharesIn, twoMarks, whole } from './company.shared';

const RIGHTS = [[4, 1], [3, 1], [5, 1], [3, 2], [5, 2], [2, 1], [6, 1]] as const;
/** 'one new share for every four held' */
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'] as const;
export const ratioWords = (fresh: number, held: number): string => `${WORDS[fresh]} new share${fresh > 1 ? 's' : ''} for every ${WORDS[held]} held`;
export const ratioIn = (text: string): [fresh: number, held: number] => {
  const m = /(\w+) new shares? for every (\w+) held/.exec(text);
  return [(WORDS as readonly string[]).indexOf(m?.[1] ?? ''), (WORDS as readonly string[]).indexOf(m?.[2] ?? '')];
};
/** A rights issue whose price after the issue is a whole number: `k` is the fall for one new share in the bundle. */
export function pickRights(rng: Rng) {
  const [held, fresh] = rng.pick(RIGHTS);
  const k = rng.int(2, 12);
  const price = 5 * rng.int(6, 40);
  const market = price + k * (held + fresh);
  return { held, fresh, market, price, ...rightsValue({ held, fresh, market, price }) };
}
const VALUE_RULE = 'The value of the right to one new share is the theoretical price after the issue less the price of the rights share.';

// ---------------------------------------------------------------- c1 and c2: rights

const raised = figureTemplate({
  id: 'A66.money-raised-by-a-rights-issue',
  conceptId: 'c1',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [held, fresh] = rng.pick(RIGHTS);
    const face = rng.pick([10, 100]);
    const capital = held * face * 1000 * rng.int(3, 20);
    const old = capital / face;
    const premium = (face / 10) * rng.int(2, 15);
    const n = (old / held) * fresh;
    return {
      text: `${pickCompany(rng)} has a paid-up equity capital of ${rupees(capital)} in fully paid shares of ${rupees(face)} each. It makes a rights issue of ${ratioWords(fresh, held)}, at a premium of ${rupees(premium)} a share, payable in full with the application. Every share is taken up. How much money comes in?`,
      hints: ['How many shares are there now, and how many are offered?'],
      working: [
        { title: 'Shares now', text: `${rupees(capital)} ÷ ${rupees(face)} = ${nos(old)}` },
        { title: 'New shares', text: `${nos(old)} × ${fresh} ÷ ${held} = ${nos(n)}` },
        { title: 'Money', text: `${nos(n)} × ${rupees(face + premium)} = ${rupees(n * (face + premium))}` },
      ],
      explanation: 'A rights issue is an issue for cash like any other. Only the people to whom it is offered differ.',
      answer: n * (face + premium),
      errors: [
        err(n * face, 'Left out the premium.', 'Each new share brings in its face value and the premium.', true),
        err((old / (held + fresh)) * fresh * (face + premium), 'Divided by old and new shares together.', 'The ratio is to the shares held.'),
        err(n * premium, 'Counted the premium only.', 'The face value is paid too.'),
        err(old * (face + premium), 'Took one new share for each share held.', `The offer is ${ratioWords(fresh, held)}.`),
      ],
    };
  },
  check: (q) => {
    const [capital = NaN, face = NaN, premium = NaN] = amounts(q);
    const [fresh, held] = ratioIn(q.prompt.text);
    return ((capital / face) * fresh * (face + premium)) / held;
  },
});

const priceAfter = figureTemplate({
  id: 'A66.price-after-a-rights-issue',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const r = pickRights(rng);
    const all = r.held + r.fresh;
    return {
      text: `Shares of ${pickCompany(rng)} sell at ${rupees(r.market)} each with the right attached. The company offers ${ratioWords(r.fresh, r.held)}, at ${rupees(r.price)} each. What is the theoretical price of a share after the issue?`,
      hints: [`Take the ${r.held} old shares and the ${r.fresh === 1 ? 'new one' : `${r.fresh} new ones`} together.`],
      working: [
        { title: 'Value of the bundle', text: `${r.held} × ${rupees(r.market)} + ${r.fresh} × ${rupees(r.price)} = ${rupees(r.held * r.market + r.fresh * r.price)}` },
        { title: 'For each share', text: `${rupees(r.held * r.market + r.fresh * r.price)} ÷ ${all} = ${rupees(r.exRights)}` },
      ],
      explanation: 'The company is worth what it was worth before plus the money that comes in, spread over all the shares.',
      answer: r.exRights,
      errors: [
        err((r.market + r.price) / 2, 'Took the plain average of the two prices.', 'There are more old shares than new ones, so the old price has more weight.', true),
        err((r.fresh * r.market + r.held * r.price) / all, 'Exchanged the weights.', 'The old shares go with the market price.'),
        err((r.held * r.market) / all, 'Left out the money paid for the new shares.', 'It adds to what the company is worth.'),
        err((r.held * r.market + r.fresh * r.price) / r.held, 'Divided by the old shares only.', 'The new shares share in the value too.'),
        err(r.market, 'Left the price as it was.', 'New shares sold below the market price bring it down.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, p = NaN] = amounts(q);
    const [f, h] = ratioIn(q.prompt.text);
    return (h * m + f * p) / (h + f);
  },
});

const rightsSold = figureTemplate({
  id: 'A66.rights-sold-by-a-holder',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const r = pickRights(rng);
    const lots = 10 * rng.int(4, 30);
    const [mine, offered] = [lots * r.held, lots * r.fresh];
    const answer = offered * r.perFreshShare;
    const who = pickPerson(rng);
    return {
      text: `${who} holds ${nos(mine)} shares in ${pickCompany(rng)}. They sell at ${rupees(r.market)} with the right attached. The company offers ${ratioWords(r.fresh, r.held)}, at ${rupees(r.price)}. ${who} does not want new shares and sells all the rights at their theoretical value. How much does ${who} receive?`,
      conventions: [VALUE_RULE],
      hints: ['Start with the price after the issue.'],
      working: [
        { title: 'Price after the issue', text: `(${r.held} × ${rupees(r.market)} + ${r.fresh} × ${rupees(r.price)}) ÷ ${r.held + r.fresh} = ${rupees(r.exRights)}` },
        { title: 'Right to one new share', text: `${rupees(r.exRights)} − ${rupees(r.price)} = ${rupees(r.perFreshShare)}` },
        { title: 'Received', text: `${nos(offered)} × ${rupees(r.perFreshShare)} = ${rupees(answer)}` },
      ],
      explanation: `The money makes good the fall in the price: ${nos(mine)} shares × ${rupees(r.perShareHeld)} = ${rupees(answer)}. ${who} is no better or worse off.`,
      answer,
      errors: [
        err(offered * (r.market - r.price), 'Used the price before the issue.', 'The buyer of the right gets a share that sells at the lower price after the issue.', true),
        err(offered * r.perShareHeld, 'Used the fall in the price for each new share.', 'That fall is the value of the right for one share held, not for one new share.'),
        err(mine * r.perFreshShare, 'Counted a right to one new share for each share held.', `${who} may take ${nos(offered)} new shares.`),
        err(offered * r.price, 'Took the price of the new shares.', `${who} takes none, so nothing is paid.`),
        err(offered * r.exRights, 'Took the full price of the new shares.', 'The buyer still has to pay the company for them.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, p = NaN] = amounts(q);
    const [f, h] = ratioIn(q.prompt.text);
    return (sharesIn(q)[0] as number) * (m - (h * m + f * p) / (h + f));
  },
});

const partTaken = figureTemplate({
  id: 'A66.net-payment-when-some-rights-are-sold',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const r = pickRights(rng);
    const lots = 20 * rng.int(4, 20);
    const [mine, offered] = [lots * r.held, lots * r.fresh];
    const taken = 10 * rng.int(Math.ceil(offered / 20), offered / 10 - 2);
    const sold = offered - taken;
    const answer = taken * r.price - sold * r.perFreshShare;
    const who = pickPerson(rng);
    if (!whole(answer) || answer < 0.15 * taken * r.price) return null;
    return {
      text: `${pickCompany(rng)} offers its shareholders ${ratioWords(r.fresh, r.held)}, at ${rupees(r.price)}. Before the issue a share sells at ${rupees(r.market)} with the right attached. ${who} holds ${nos(mine)} shares. ${who} takes up ${nos(taken)} new shares and sells the right to the others at its theoretical value. What does ${who} have to pay in all, net of the money from the sale?`,
      conventions: [VALUE_RULE],
      hints: [`How many new shares may ${who} take in all?`],
      working: [
        { title: 'Rights sold', text: `${nos(mine)} × ${r.fresh} ÷ ${r.held} − ${nos(taken)} = ${nos(sold)}` },
        { title: 'Value of each', text: `${rupees(r.exRights)} − ${rupees(r.price)} = ${rupees(r.perFreshShare)}` },
        { title: 'Net payment', text: `${nos(taken)} × ${rupees(r.price)} − ${nos(sold)} × ${rupees(r.perFreshShare)} = ${rupees(answer)}` },
      ],
      explanation: `The theoretical price after the issue is ${rupees(r.exRights)}, and the right to a new share is worth what a buyer saves on it.`,
      answer,
      errors: [
        err(taken * r.price - sold * (r.market - r.price), 'Valued the rights at the price before the issue.', 'After the issue a share sells for less.', true),
        err(taken * r.price, 'Left out the sale of the other rights.', 'It brings in money.'),
        err(taken * r.price - sold * r.perShareHeld, 'Valued each right at the fall in the price of one share held.', 'The right to one new share is worth more than that.'),
        err(taken * r.price + sold * r.perFreshShare, 'Added the money from the sale.', 'It is received, so it lowers the net payment.'),
        err(taken * r.price - offered * r.perFreshShare, 'Counted all the rights as sold.', 'Some of them were used to take up new shares.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [p = NaN, m = NaN] = amounts(q);
    const [f, h] = ratioIn(q.prompt.text);
    const [mine = NaN, taken = NaN] = sharesIn(q);
    const ex = (h * m + f * p) / (h + f);
    return taken * p - ((mine * f) / h - taken) * (ex - p);
  },
});

const rightsThenBonus = figureTemplate({
  id: 'A66.price-after-rights-and-bonus',
  conceptId: 'c2',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const r = pickRights(rng);
    const [held, fresh] = rng.pick([[4, 1], [3, 1], [2, 1], [5, 1], [3, 2], [1, 1]] as const);
    const answer = (r.exRights * held) / (held + fresh);
    const wrong = (r.market * held) / (held + fresh);
    if (!whole(answer) || !whole(wrong)) return null;
    const [a, b] = [r.held + r.fresh, held + fresh];
    return {
      text: `A share of ${pickCompany(rng)} sells at ${rupees(r.market)}, with the right to a new issue attached. The company first makes a rights issue of ${ratioWords(r.fresh, r.held)}, at ${rupees(r.price)}, and all of it is taken up. It then gives ${WORDS[fresh]} fully paid bonus share${fresh > 1 ? 's' : ''} for every ${WORDS[held]} held, the rights shares included. What is the theoretical price of a share after both issues?`,
      hints: ['Take the two issues one after the other.', 'A bonus issue brings in no money.'],
      working: [
        { title: 'After the rights issue', text: `(${r.held} × ${rupees(r.market)} + ${r.fresh} × ${rupees(r.price)}) ÷ ${a} = ${rupees(r.exRights)}` },
        { title: 'After the bonus', text: `${held} × ${rupees(r.exRights)} ÷ ${b} = ${rupees(answer)}` },
      ],
      explanation: 'A rights issue adds money as well as shares. A bonus issue adds shares only, so the same value is spread over more of them.',
      answer,
      errors: [
        err(r.exRights, 'Stopped after the rights issue.', 'The bonus shares bring the price down again.', true),
        err(wrong, 'Left out the rights issue.', 'It had already brought the price down.'),
        err((held * r.exRights + fresh * r.price) / b, 'Treated the bonus shares as if they were paid for at the rights price.', 'Holders pay nothing for them.'),
        err((r.exRights * fresh) / b, 'Took the share of the bonus shares in the value.', 'The value is that of the shares held before the bonus.'),
        err((((r.market + r.price) / 2) * held) / b, 'Took the plain average of the two prices for the rights issue.', 'The old shares have more weight.'),
      ],
    };
  },
  check: (q) => {
    const [m = NaN, p = NaN] = amounts(q);
    const [f, h] = ratioIn(q.prompt.text);
    const b = /gives (\w+) fully paid bonus shares? for every (\w+) held/.exec(q.prompt.text);
    const [bf, bh] = [(WORDS as readonly string[]).indexOf(b?.[1] ?? ''), (WORDS as readonly string[]).indexOf(b?.[2] ?? '')];
    return (((h * m + f * p) / (h + f)) * bh) / (bh + bf);
  },
});

// ---------------------------------------------------------------- c3, c4, c5: bonus

const RATIOS = [[4, 1], [5, 1], [3, 1], [2, 1], [5, 2], [3, 2]] as const;
const bonusWords = (fresh: number, held: number) => `${WORDS[fresh]} bonus share${fresh > 1 ? 's' : ''} for every ${WORDS[held]} held`;
const bonusIn = (text: string): [number, number] => {
  const m = /(\w+) bonus shares? for every (\w+) held/.exec(text);
  return [(WORDS as readonly string[]).indexOf(m?.[1] ?? ''), (WORDS as readonly string[]).indexOf(m?.[2] ?? '')];
};

const capitalised = figureTemplate({
  id: 'A66.sum-capitalised-by-a-bonus',
  conceptId: 'c3',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const [held, fresh] = rng.pick(RATIOS);
    const face = rng.pick([10, 100]);
    const capital = held * face * (face === 10 ? 1000 : 100) * rng.int(4, 30);
    const market = face * rng.int(3, 8);
    const n = ((capital / face) * fresh) / held;
    return {
      text: `${pickCompany(rng)} has equity capital of ${rupees(capital)} in fully paid shares of ${rupees(face)} each, which sell at ${rupees(market)}. It gives its shareholders ${bonusWords(fresh, held)}, fully paid at face value. By how much do its reserves fall?`,
      hints: ['A bonus issue is recorded at the face value of the shares given.'],
      working: [
        { title: 'Bonus shares', text: `${nos(capital / face)} × ${fresh} ÷ ${held} = ${nos(n)}` },
        { title: 'Taken from reserves', text: `${nos(n)} × ${rupees(face)} = ${rupees(n * face)}` },
      ],
      explanation: 'The sum moves from reserves to Share Capital. Nothing is paid, and the market price plays no part in the entry.',
      answer: n * face,
      errors: [
        err(n * market, 'Used the market price.', 'The reserves have to pay up only the face value of the shares given.', true),
        err(((capital / (held + fresh)) * fresh), 'Divided by old and new shares together.', 'The ratio is to the shares held.'),
        err(capital, 'Took the whole capital.', 'Only the new shares are paid up from reserves.'),
        err(n * (market - face), 'Took the market price above the face value.', 'The issue is at face value.'),
      ],
    };
  },
  check: (q) => {
    const [f, h] = bonusIn(q.prompt.text);
    return ((amounts(q)[0] as number) * f) / h;
  },
});

/** Reserves, and what each may do: pay up fully paid bonus shares, or only be free, or neither. */
const RESERVES = [
  { label: 'General Reserve', use: 'free' },
  { label: 'Surplus in the Statement of Profit and Loss', use: 'free' },
  { label: 'Dividend Equalisation Reserve, not needed for any other purpose', use: 'free' },
  { label: 'Capital Reserve, a profit received in cash', use: 'free' },
  { label: 'Securities Premium, received in cash', use: 'bonus' },
  { label: 'Capital Redemption Reserve', use: 'bonus' },
  { label: 'Revaluation Reserve', use: 'none' },
  { label: 'Debenture Redemption Reserve, for debentures not yet redeemed', use: 'none' },
] as const;
const FULL_BONUS = 'fully paid bonus shares';
const CAPITAL_PROFIT = 'A capital profit that has been received in cash is treated as a free reserve.';
const largest = figureTemplate({
  id: 'A66.reserves-open-to-a-bonus',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const of = (use: string) => rng.shuffle(RESERVES.filter((r) => r.use === use));
    const chosen = [...of('free').slice(0, 2), ...of('bonus'), ...of('none').slice(0, 1)].map((r) => ({ ...r, x: 10_000 * rng.int(4, 45) }));
    const sum = (...uses: string[]) => chosen.filter((r) => uses.includes(r.use)).reduce((a, r) => a + r.x, 0);
    const full = rng.bool();
    const answer = full ? sum('free', 'bonus') : sum('free');
    const [first, second] = chosen.filter((r) => r.use === 'bonus') as [(typeof chosen)[0], (typeof chosen)[0]];
    const low = (s: string) => s.replace(/,.*$/, '');
    return {
      text: `${pickCompany(rng)} has these reserves. The articles and the members allow the largest use that the law permits. How much of the reserves can be used ${full ? `to pay up ${FULL_BONUS}` : 'to make its partly paid equity shares fully paid, without a payment by the holders'}?`,
      tables: [money(rng.shuffle(chosen).map((r) => [r.label, r.x] as const), ['Reserve', 'Amount'])],
      ...(chosen.some((r) => r.label.startsWith('Capital Reserve')) ? { conventions: [CAPITAL_PROFIT] } : {}),
      hints: [full ? 'Section 63 names three sources.' : 'Two of the reserves may be used for fully paid bonus shares only.'],
      working: chosen.map((r) => ({ title: low(r.label), text: `${rupees(r.x)}: ${r.use === 'free' ? 'free, so it can be used' : r.use === 'none' ? 'not a free reserve' : full ? 'can be used' : 'only for fully paid bonus shares'}` })),
      explanation: full ? 'Free reserves, securities premium and capital redemption reserve may pay up new shares. A revaluation gain has not been realised, and a reserve tied to debentures is not free.' : 'Securities premium and capital redemption reserve may be used for new, fully paid bonus shares. For calls on shares already issued only free reserves are left.',
      answer,
      errors: [
        full
          ? err(sum('free'), 'Used free reserves only.', 'Section 63 also names securities premium and capital redemption reserve.', true)
          : err(sum('free', 'bonus'), 'Used securities premium and capital redemption reserve as well.', 'The law lets them pay up fully paid bonus shares, not calls on partly paid shares.', true),
        err(sum('free', 'bonus', 'none'), 'Used every reserve.', 'One of them is not a free reserve.'),
        err(sum('free') + first.x, full ? `Left out this reserve: ${low(second.label)}.` : `Used this reserve as well: ${low(first.label)}.`, full ? 'It may pay up fully paid bonus shares.' : 'It may pay up fully paid bonus shares only.'),
        err(sum('free', 'none'), 'Took a reserve that is not free for a free one.', full ? 'It cannot be used, while the premium and the capital redemption reserve can.' : 'It is held for a purpose of its own or is not a realised profit.'),
        err(sum('bonus'), 'Left out the free reserves.', 'They may be used for any such purpose.'),
      ],
    };
  },
  check: (q) => {
    const full = q.prompt.text.includes(FULL_BONUS);
    return RESERVES.filter((r) => r.use === 'free' || (full && r.use === 'bonus')).reduce((x, r) => x + valOr0(q, r.label), 0);
  },
});

const ORDER = 'To keep its free reserves, the company uses Capital Redemption Reserve first, then Securities Premium, and General Reserve last.';
const [CRR, SP, GR] = ['Capital Redemption Reserve', 'Securities Premium', 'General Reserve'] as const;

const generalLeft = figureTemplate({
  id: 'A66.general-reserve-after-a-bonus',
  conceptId: 'c4',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [held, fresh] = rng.pick(RATIOS);
    const old = held * 1000 * rng.int(6, 30);
    const need = (old / held) * fresh * 10;
    const [crr, sp] = [5000 * rng.int(4, 24), 5000 * rng.int(4, 30)];
    const gr = 5000 * rng.int(30, 160);
    if (crr + sp >= need || need >= gr - 10_000) return null;
    const drawn = drawInOrder(need, [[CRR, crr], [SP, sp], [GR, gr]] as const);
    const used = (drawn[2] as [string, number])[1];
    return {
      text: `${pickCompany(rng)} has ${nos(old)} fully paid equity shares of ${rupees(10)} each. It issues ${bonusWords(fresh, held)}, fully paid. What is left in General Reserve after the issue?`,
      tables: [money([[GR, gr], [SP, sp], [CRR, crr]], ['Reserve before the issue', 'Amount'])],
      conventions: [ORDER],
      hints: ['Find the sum needed, and use up the first two reserves.'],
      working: [
        { title: 'Needed', text: `${nos(need / 10)} × ${rupees(10)} = ${rupees(need)}` },
        { title: 'From General Reserve', text: `${rupees(need)} − ${rupees(crr)} − ${rupees(sp)} = ${rupees(used)}` },
        { title: 'Left', text: `${rupees(gr)} − ${rupees(used)} = ${rupees(gr - used)}` },
      ],
      explanation: 'The first two reserves can be used for little else, so they go first. General Reserve can still pay dividends.',
      answer: gr - used,
      errors: [
        err(gr - need, 'Took the whole sum from General Reserve.', 'The other two reserves come first.', true),
        err(gr - need + sp, 'Did not use the Capital Redemption Reserve.', 'It may pay up fully paid bonus shares.'),
        err(gr - need + crr, 'Did not use Securities Premium.', 'It may pay up fully paid bonus shares.'),
        err(used, 'Gave the sum taken from General Reserve.', 'The question asks for what is left.'),
        err(gr, 'Left General Reserve as it was.', `The other two reserves are short by ${rupees(used)}.`),
        err(gr - Math.max(0, (need * held) / (held + fresh) - crr - sp), 'Divided by old and new shares together.', 'The ratio is to the shares held.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [f, h] = bonusIn(q.prompt.text);
    return val(q, GR) - (((sharesIn(q)[0] as number) * f * 10) / h - val(q, SP) - val(q, CRR));
  },
});

const callFromReserves = figureTemplate({
  id: 'A66.partly-paid-shares-made-full',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const k = rng.pick([1, 10]);
    const paid = rng.pick([5, 6, 7, 8]);
    const [full, partly] = [1000 * rng.int(10, 40), 1000 * rng.int(8, 40)];
    const capital = (full * 10 + partly * paid) * k;
    const answer = partly * (10 - paid) * k;
    if (full === partly) return null;
    return {
      text: `${pickCompany(rng)} has ${nos(full + partly)} equity shares of ${rupees(10 * k)} each. ${rupees(paid * k)} has been called and paid on some of them, and the rest are fully paid. Its paid-up equity capital is ${rupees(capital)}. It decides to use free reserves so that every share is fully paid. How much does it need?`,
      hints: ['What would the paid-up capital be if every share were fully paid?'],
      working: [
        { title: 'All fully paid', text: `${nos(full + partly)} × ${rupees(10 * k)} = ${rupees((full + partly) * 10 * k)}` },
        { title: 'Needed', text: `${rupees((full + partly) * 10 * k)} − ${rupees(capital)} = ${rupees(answer)}` },
      ],
      explanation: `${nos(partly)} shares were partly paid. The company makes a call of ${rupees((10 - paid) * k)} on them and pays it from its free reserves.`,
      answer,
      errors: [
        err((full + partly) * (10 - paid) * k, 'Made the call on every share.', 'Some shares are fully paid already.', true),
        err(partly * paid * k, 'Took what has been paid on the partly paid shares.', 'What is still unpaid has to be found.'),
        err(full * (10 - paid) * k, 'Took the number of fully paid shares.', 'The other shares are the ones with money to come.'),
        err(partly * 10 * k, 'Took the face value of the partly paid shares.', `${rupees(paid * k)} on each has come in.`),
        err(capital - (full + partly) * paid * k, 'Took the capital above the sum called on all shares.', 'That is what the fully paid shares have more than the others.'),
      ],
    };
  },
  check: (q) => {
    const [face = NaN, , capital = NaN] = amounts(q);
    return (sharesIn(q)[0] as number) * face - capital;
  },
});

const bothSteps = figureTemplate({
  id: 'A66.general-reserve-after-a-call-and-a-bonus',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [held, fresh] = rng.pick(RATIOS);
    const unpaid = rng.int(2, 4);
    const partly = 1000 * rng.int(6, 30);
    const full = 1000 * rng.int(6, 30);
    const all = full + partly;
    if (all % (1000 * held) !== 0) return null;
    const call = partly * unpaid;
    const need = (all / held) * fresh * 10;
    const [crr, sp] = [5000 * rng.int(3, 24), 5000 * rng.int(3, 30)];
    const gr = 5000 * rng.int(30, 120);
    const fromGr = need - crr - sp;
    const answer = gr - call - fromGr;
    if (fromGr <= 0 || answer < 15_000) return null;
    return {
      text: `${pickCompany(rng)} has ${nos(full)} equity shares of ${rupees(10)} each, fully paid, and ${nos(partly)} equity shares of ${rupees(10)} each with ${rupees(10 - unpaid)} paid. It first makes the partly paid shares fully paid out of its reserves. It then issues ${bonusWords(fresh, held)}, on all the shares. What is left in General Reserve?`,
      tables: [money([[SP, sp], [GR, gr], [CRR, crr]], ['Reserve at the start', 'Amount'])],
      conventions: [`For the bonus shares: ${ORDER.charAt(0).toLowerCase()}${ORDER.slice(1)}`],
      hints: ['Which of the three reserves may pay the call?', 'The bonus is worked on all the shares.'],
      working: [
        { title: 'Call, from General Reserve', text: `${nos(partly)} × ${rupees(unpaid)} = ${rupees(call)}` },
        { title: 'Bonus', text: `${nos(all)} × ${fresh} ÷ ${held} × ${rupees(10)} = ${rupees(need)}` },
        { title: 'Bonus, from General Reserve', text: `${rupees(need)} − ${rupees(crr)} − ${rupees(sp)} = ${rupees(fromGr)}` },
        { title: 'Left', text: `${rupees(gr)} − ${rupees(call)} − ${rupees(fromGr)} = ${rupees(answer)}` },
      ],
      explanation: 'Only free reserves may pay the call. Capital Redemption Reserve and Securities Premium help with the fully paid bonus shares.',
      answer,
      errors: [
        err(answer + call, 'Left out the call on the partly paid shares.', 'The holders pay nothing, so a free reserve must meet it.', true),
        err(gr - call, 'Left out the bonus.', 'The other two reserves are not enough for it.'),
        err(gr - call - need, 'Paid the whole bonus from General Reserve.', 'The other two reserves come first.'),
        err(gr - all * unpaid - fromGr, 'Made the call on every share.', 'Some shares are fully paid already.'),
        err(gr - call - Math.max(0, ((full / held) * fresh * 10) - crr - sp), 'Gave bonus shares on the shares that were fully paid at the start.', 'By then all the shares are fully paid.'),
        err(gr - fromGr - crr, 'Took the Capital Redemption Reserve out of General Reserve.', 'It is a reserve of its own.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [full = NaN, partly = NaN] = sharesIn(q);
    const paid = amounts(q)[2] as number;
    const [f, h] = bonusIn(q.prompt.text);
    const reserves = val(q, SP) + val(q, GR) + val(q, CRR);
    return reserves - partly * (10 - paid) - ((full + partly) * f * 10) / h;
  },
});

const ratioPossible = figureTemplate({
  id: 'A66.largest-bonus-issue',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const old = 10_000 * rng.int(5, 20);
    const keep = 10_000 * rng.int(5, 20);
    const [gr, sp, crr, rr] = [10_000 * rng.int(20, 60), 10_000 * rng.int(3, 20), 10_000 * rng.int(3, 20), 10_000 * rng.int(4, 25)] as const;
    const partly = 1000 * rng.int(5, 20);
    const call = partly * 2;
    const usable = gr - keep - call + sp + crr;
    if (gr - keep - call <= 0) return null;
    const answer = usable / 10;
    return {
      text: `${pickCompany(rng)} has ${nos(old)} equity shares of ${rupees(10)} each. ${nos(partly)} of these have ${rupees(8)} paid, and the rest are fully paid. The company will first make the partly paid shares fully paid from its reserves. It must keep ${rupees(keep)} in General Reserve for dividends. What is the largest number of fully paid bonus shares that it can then issue at face value?`,
      tables: [money([[GR, gr], [SP, sp], [CRR, crr], ['Revaluation Reserve', rr]], ['Reserve', 'Amount'])],
      hints: ['One of the four reserves cannot be used at all.'],
      working: [
        { title: 'Call from General Reserve', text: `${nos(partly)} × ${rupees(2)} = ${rupees(call)}` },
        { title: 'General Reserve for the bonus', text: `${rupees(gr)} − ${rupees(keep)} − ${rupees(call)} = ${rupees(gr - keep - call)}` },
        { title: 'With the other two', text: `${rupees(gr - keep - call)} + ${rupees(sp)} + ${rupees(crr)} = ${rupees(usable)}` },
        { title: 'Shares', text: `${rupees(usable)} ÷ ${rupees(10)} = ${nos(answer)}` },
      ],
      explanation: 'Revaluation Reserve may not pay up bonus shares. The call comes out of General Reserve, as the other two reserves may pay up only fully paid bonus shares.',
      answer,
      errors: [
        err((usable + rr) / 10, 'Used the Revaluation Reserve.', 'Section 63 forbids it: the gain has not been realised.', true),
        err((usable + call) / 10, 'Left out the call on the partly paid shares.', 'It is paid from the same General Reserve.'),
        err((usable + keep) / 10, 'Did not keep the sum for dividends.', 'It has to stay in General Reserve.'),
        err((gr - keep - call) / 10, 'Used General Reserve only.', 'Securities Premium and Capital Redemption Reserve may be used as well.'),
        err((usable - sp) / 10, 'Left out Securities Premium.', 'It may pay up fully paid bonus shares.'),
      ],
    };
  },
  check: (q) => {
    const partly = grab(q, /([\d,]+) of these have/);
    const keep = grab(q, /keep ₹ ([\d,]+)/);
    return (val(q, GR) + val(q, SP) + val(q, CRR) - keep - partly * 2) / 10;
  },
});

// ---------------------------------------------------------------- c6 and c7: sweat equity

const FAIR = 'Sweat equity shares are recorded at their fair value.';
const NEW_ASSET = ['a process for treating waste water', 'a design for a pump', 'a software program', 'a formula for a coating'] as const;

const noAsset = figureTemplate({
  id: 'A66.sweat-equity-for-services',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = 500 * rng.int(4, 30);
    const fair = 5 * rng.int(12, 50);
    const price = 5 * rng.int(4, fair / 5 - 4);
    if (fair === 2 * price) return null;
    return {
      text: `${pickCompany(rng)} issues ${nos(n)} sweat equity shares of ${rupees(10)} each to its engineers at ${rupees(price)} a share, for their know-how. Their fair value is ${rupees(fair)} a share. No asset that can be recorded comes to the company. How much is charged as employee cost?`,
      conventions: [FAIR],
      hints: ['What do the engineers get for less than it is worth?'],
      working: [
        { title: 'Benefit on one share', text: `${rupees(fair)} − ${rupees(price)} = ${rupees(fair - price)}` },
        { title: 'Employee cost', text: `${nos(n)} × ${rupees(fair - price)} = ${rupees(n * (fair - price))}` },
      ],
      explanation: 'What the engineers do not pay in cash they have paid in work. It is a cost of employees.',
      answer: n * (fair - price),
      errors: [
        err(n * fair, 'Charged the full value of the shares.', 'The engineers paid a part in cash.', true),
        err(n * price, 'Charged the cash received.', 'That is money coming in, not a cost.'),
        err(n * (fair - 10), 'Took the fair value above the face value.', 'That is the securities premium.'),
        err(n * (price - 10), 'Took the issue price above the face value.', 'The cost is the part of the value that is not paid for.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => {
    const [, price = NaN, fair = NaN] = amounts(q);
    return grab(q, /issues ([\d,]+) sweat/) * (fair - price);
  },
});

const yearly = figureTemplate({
  id: 'A66.sweat-equity-allowed-in-a-year',
  conceptId: 'c6',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const price = rng.pick([50, 80, 100, 125, 200, 250]);
    const byValue = 50_000_000 / price;
    // The limit by value is the higher one for a small company, and then it must stay below 25% of the capital.
    const share = rng.bool() ? 0.175 + 0.065 * rng.next() : 0.03 + 0.09 * rng.next();
    const capital = 100_000 * Math.round(byValue / share / 10_000);
    const byCapital = (0.15 * capital) / 10;
    const answer = sweatEquityLimit(capital, 10, price);
    if (!whole(byCapital, (0.25 * capital) / 10)) return null;
    return {
      text: `${pickCompany(rng)}, an unlisted company, has a paid-up equity capital of ${rupees(capital)} in shares of ${rupees(10)} each. It has never issued sweat equity shares. It wants to issue some this year at ${rupees(price)} a share. What is the largest number that the rules allow for the year?`,
      conventions: ['One crore is 1,00,00,000. The overall limit on all sweat equity shares is not reached.'],
      hints: ['The rules have two limits for a year and take the higher one.'],
      working: [
        { title: '15% of paid-up equity capital', text: `${rupees(0.15 * capital)} ÷ ${rupees(10)} = ${nos(byCapital)} shares` },
        { title: 'Issue value of ₹ 5 crore', text: `${rupees(50_000_000)} ÷ ${rupees(price)} = ${nos(byValue)} shares` },
        { title: 'Higher of the two', text: nos(answer) },
      ],
      explanation: 'In a year a company may issue sweat equity shares of 15% of its paid-up equity capital, or shares with an issue value of ₹ 5 crore, whichever is higher.',
      answer,
      errors: [
        err(Math.min(byCapital, byValue), 'Took the lower limit.', 'The rules allow the higher of the two.', true),
        err((0.25 * capital) / 10, 'Used 25% of the capital.', 'That is the limit on all sweat equity shares at any time.'),
        err(byCapital + byValue, 'Added the two limits.', 'One or the other applies.'),
        err((0.1 * capital) / 10, 'Used 10% of the capital.', 'The rate for a year is 15%.'),
        err(5_000_000, 'Divided ₹ 5 crore by the face value.', 'This limit is on the issue value.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => {
    const [capital = NaN, face = NaN, price = NaN] = amounts(q);
    return Math.max((capital * 15) / 100 / face, 5e7 / price);
  },
});

const withAsset = figureTemplate({
  id: 'A66.sweat-equity-with-an-asset',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = 500 * rng.int(6, 30);
    const fair = 5 * rng.int(14, 50);
    const price = 5 * rng.int(3, 10);
    const gap = n * (fair - price);
    const asset = 5000 * Math.round((gap * (0.3 + 0.4 * rng.next())) / 5000);
    const e = sweatEquityEntry({ shares: n, face: 10, fair, price, asset });
    if (e.expense < 10_000 || e.expense === asset) return null;
    return {
      text: `${pickCompany(rng)} issues ${nos(n)} sweat equity shares of ${rupees(10)} each to a director at ${rupees(price)} a share. In return it also gets ${rng.pick(NEW_ASSET)}, which a registered valuer puts at ${rupees(asset)} and which it records as an asset. The fair value of a share is ${rupees(fair)}. How much is charged as employee cost?`,
      conventions: [FAIR],
      hints: ['The value given has to be matched by cash, by the asset, and by the rest.'],
      working: [
        { title: 'Value given', text: `${nos(n)} × ${rupees(fair)} = ${rupees(e.value)}` },
        { title: 'Cash received', text: `${nos(n)} × ${rupees(price)} = ${rupees(e.cash)}` },
        { title: 'Employee cost', text: `${rupees(e.value)} − ${rupees(e.cash)} − ${rupees(asset)} = ${rupees(e.expense)}` },
      ],
      explanation: 'The asset enters the Balance Sheet at its valued amount. What the shares are worth beyond cash and asset is pay for the director.',
      answer: e.expense,
      errors: [
        err(gap, 'Left out the asset.', 'A part of the value is matched by it.', true),
        err(e.value - asset, 'Left out the cash.', 'The director paid for a part of the value.'),
        err(asset, 'Gave the value of the asset.', 'It goes to the Balance Sheet.'),
        err(n * (fair - 10) - asset, 'Deducted the face value and not the price paid.', 'Cash comes in at the issue price.'),
        err(e.expense - e.capital, 'Deducted the share capital as well as the cash.', 'The face value is a part of the credit, not something received.'),
        err(e.value, 'Charged the full value of the shares.', 'Cash and an asset came in for a part of it.'),
      ].filter((x) => x.value > 0),
    };
  },
  check: (q) => {
    const [, price = NaN, asset = NaN, fair = NaN] = amounts(q);
    return grab(q, /issues ([\d,]+) sweat/) * (fair - price) - asset;
  },
});

const profitAfterSweat = figureTemplate({
  id: 'A66.sweat-equity-and-profit',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = 500 * rng.int(6, 24);
    const fair = 5 * rng.int(14, 40);
    const price = 5 * rng.int(3, 10);
    const life = rng.pick([4, 5, 8, 10]);
    const gap = n * (fair - price);
    const asset = life * 5000 * Math.round((gap * (0.3 + 0.4 * rng.next())) / (life * 5000));
    const e = sweatEquityEntry({ shares: n, face: 10, fair, price, asset });
    const before = 10_000 * rng.int(60, 200);
    const cost = e.expense + asset / life;
    const answer = before - cost;
    if (asset <= 0 || e.expense < 20_000 || gap >= before * 0.8) return null;
    return {
      text: `On the first day of the year ${pickCompany(rng)} issued ${nos(n)} sweat equity shares of ${rupees(10)} each to its research head at ${rupees(price)} a share. The fair value of a share was ${rupees(fair)}. The company also received ${rng.pick(NEW_ASSET)}, valued at ${rupees(asset)}, which it records as an asset and writes off evenly over ${life} years. The profit of the year was ${rupees(before)} before any effect of this issue. What is the profit after it?`,
      conventions: [FAIR, 'Leave out tax. The pay element is charged in the year of issue.'],
      hints: ['Two charges reach the year: the pay element, and one year of the asset.'],
      working: [
        { title: 'Employee cost', text: `${nos(n)} × (${rupees(fair)} − ${rupees(price)}) − ${rupees(asset)} = ${rupees(e.expense)}` },
        { title: 'Asset written off', text: `${rupees(asset)} ÷ ${life} = ${rupees(asset / life)}` },
        { title: 'Profit', text: `${rupees(before)} − ${rupees(e.expense)} − ${rupees(asset / life)} = ${rupees(answer)}` },
      ],
      explanation: 'The pay element is a cost at once. The asset is a cost over the years in which it is used.',
      answer,
      errors: [
        err(before - e.expense, 'Left out the asset written off.', 'One year of its life has passed.', true),
        err(before - gap, 'Charged the asset in full.', 'It is spread over its life.'),
        err(before - asset / life, 'Left out the employee cost.', 'The shares were worth more than the cash and the asset.'),
        err(before - gap - asset / life, 'Did not deduct the asset from the employee cost.', 'That part of the value is matched by the asset.'),
        err(before - e.expense / life - asset / life, 'Spread the employee cost over the life of the asset.', 'Here the pay element belongs to the year of issue.'),
      ],
    };
  },
  check: (q) => {
    const [, price = NaN, fair = NaN, asset = NaN, before = NaN] = amounts(q);
    return before - (grab(q, /issued ([\d,]+) sweat/) * (fair - price) - asset) - asset / grab(q, /over (\d+) years/);
  },
});

export const figureTemplates: Template[] = [
  raised, priceAfter, capitalised, noAsset,
  rightsSold, largest, generalLeft, callFromReserves, yearly, withAsset,
  partTaken, rightsThenBonus, bothSteps, ratioPossible, profitAfterSweat,
].map(twoMarks);
