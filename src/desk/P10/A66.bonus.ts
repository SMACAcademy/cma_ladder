/** A66.d1: partly paid shares made fully paid, then a bonus issue. A66.d4: a rights issue followed by a bonus on the larger capital. */
import { drawInOrder } from '@/engine/accounting/shareCapital';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { given, grab, journal, money, pickCompany, sharesInText, statement } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A66');
const WORDS = ['none', 'one', 'two', 'three', 'four', 'five', 'six'] as const;
const wordAt = (s: string | undefined) => (WORDS as readonly string[]).indexOf((s ?? '').toLowerCase());
const [CRR, SP, GR, RR] = ['Capital Redemption Reserve', 'Securities Premium', 'General Reserve', 'Revaluation Reserve'] as const;
const ORDER = `The company wishes to keep its General Reserve as high as the law allows, and uses ${CRR} before ${SP}.`;

// ---------------------------------------------------------------- A66.d1

function buildBonus(rng: Rng): DeskSheet | null {
  const [held, fresh] = rng.pick([[4, 1], [3, 1], [2, 1], [5, 2], [5, 1]] as const);
  const unpaid = rng.int(2, 4);
  const [full, partly] = [5000 * rng.int(4, 16), 5000 * rng.int(2, 8)];
  const all = full + partly;
  if (all % held !== 0 || full === partly) return null;
  const extra = (all / held) * fresh;
  const need = extra * 10;
  const call = partly * unpaid;
  const crr = 5000 * rng.int(6, 24);
  const sp = 5000 * rng.int(6, 24);
  const gr = 5000 * rng.int(40, 120);
  const rr = 5000 * rng.int(10, 40);
  const fromGr = need - crr - sp;
  const left = gr - call - fromGr;
  if (fromGr < 10_000 || left < 10_000 || new Set([crr, sp, gr, rr]).size < 4) return null;
  const drawn = drawInOrder(need, [[CRR, crr], [SP, sp], [GR, gr - call]] as const);
  const paid = full * 10 + partly * (10 - unpaid);
  const capital = (all + extra) * 10;
  const company = pickCompany(rng);
  return {
    prompt: {
      text: `The equity capital of ${company} is made up of ${num(full)} equity shares of ₹ 10 each, fully paid, and ${num(partly)} equity shares of ₹ 10 each on which ${inr(10 - unpaid)} has been called and paid. Its reserves are shown.\n\nThe members have resolved to make the partly paid shares fully paid without a payment by the holders, and then to issue ${WORDS[fresh]} fully paid bonus share${fresh > 1 ? 's' : ''} for every ${WORDS[held]} shares held.\n\nPass the journal entries, and show the capital and reserves after both steps.`,
      tables: [given([[GR, gr], [SP, sp], [CRR, crr], [RR, rr]], ['Reserve', '₹'])],
    },
    conventions: [ORDER, 'The premium was received in cash. The articles allow both steps.'],
    checkpoints: [
      money('call', 'Needed for the partly paid shares', call, 'The unpaid part of the face value, on the partly paid shares only.'),
      money('need', 'Share capital issued as bonus', need, 'All shares held, old fully paid ones and those just made fully paid.'),
      money('fromGr', 'Taken from General Reserve for the bonus', fromGr, 'What the other two reserves leave uncovered.', (own) => (own.need ?? 0) - crr - sp),
      money('left', 'General Reserve after both steps', left, 'Two sums have left it.', (own) => gr - (own.call ?? 0) - (own.fromGr ?? 0)),
      money('capital', 'Equity Share Capital after both steps', capital, 'Capital paid up before, the call, and the bonus.', (own) => paid + (own.call ?? 0) + (own.need ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Working**',
          `Partly paid shares: ${num(partly)} × ${inr(unpaid)} = ${inr(call)}. Only a free reserve may be used for this, so it comes from General Reserve.`,
          `Bonus: ${num(all)} × ${fresh} ÷ ${held} = ${num(extra)} shares, or ${inr(need)}.`,
          `Sources: ${drawn.map(([name, x]) => `${name} ${inr(x)}`).join(', ')}.`,
          `${RR} may not be used.`,
        ].join('\n'),
      },
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${company}`, [
            { dr: [[GR, call]], cr: [['Bonus to Shareholders', call]], being: 'free reserve set aside to pay the final call' },
            { dr: [['Share Final Call', call]], cr: [['Equity Share Capital', call]], being: `final call of ${inr(unpaid)} on ${num(partly)} shares` },
            { dr: [['Bonus to Shareholders', call]], cr: [['Share Final Call', call]], being: 'call met from the sum set aside' },
            { dr: drawn, cr: [['Bonus to Shareholders', need]], being: `reserves used for ${num(extra)} bonus shares` },
            { dr: [['Bonus to Shareholders', need]], cr: [['Equity Share Capital', need]], being: 'bonus shares issued, fully paid' },
          ]),
        ],
      },
      {
        text: '**Capital and reserves**',
        tables: [
          statement('Before and after', [
            ['Equity Share Capital', paid, capital],
            [CRR, crr, 0],
            [SP, sp, 0],
            [GR, gr, left],
            [RR, rr, rr],
            ['**Total**', paid + crr + sp + gr + rr, capital + left + rr],
          ], ['Before ₹', 'After ₹']),
        ],
      },
      { text: `The total has not changed: no money came in or went out. There are now ${num(all + extra)} shares, all fully paid.` },
    ],
    guide: [
      step(1, `Sum for the partly paid shares: ${inr(call)}`),
      step(1, 'It is taken from General Reserve alone'),
      step(1, 'Entries for the final call, and for its settlement'),
      step(1, `${num(extra)} bonus shares, worked on all the shares, or ${inr(need)}`),
      step(1, `Reserves used in the stated order, with ${inr(fromGr)} from General Reserve`),
      step(0.5, `${RR} left as it was`),
      step(1, `Equity Share Capital of ${inr(capital)} and General Reserve of ${inr(left)} after both steps`),
      step(0.5, 'Same total of capital and reserves before and after'),
    ],
    watch: [
      `${CRR} and ${SP} may pay up new, fully paid bonus shares. They may not pay the call.`,
      'Work the bonus on all the shares, as the partly paid ones are fully paid by then.',
      'A reserve made by revaluing assets is no source of bonus shares.',
    ],
  };
}

export const bonusUnit = unitOf(1, 'Partly paid shares, then a bonus', 'Journal, and capital and reserves after both steps', {
  build: buildBonus,
  verify(s) {
    const [full = NaN, partly = NaN] = sharesInText(s);
    const paid = grab(s, /on which ₹ (\d+) has been called/);
    const m = /issue (\w+) fully paid bonus shares? for every (\w+) shares held/.exec(s.prompt.text);
    const need = ((full + partly) * 10 * wordAt(m?.[1])) / wordAt(m?.[2]);
    const call = partly * (10 - paid);
    const fromGr = need - figure(s, CRR) - figure(s, SP);
    return agrees(s, { call, need, fromGr, left: figure(s, GR) - call - fromGr, capital: (full + partly) * 10 + need });
  },
});

// ---------------------------------------------------------------- A66.d4

function buildBoth(rng: Rng): DeskSheet | null {
  const [h1, f1] = rng.pick([[4, 1], [5, 1], [3, 1], [2, 1], [5, 2]] as const);
  const [h2, f2] = rng.pick([[2, 1], [3, 1], [4, 1], [5, 2], [3, 2]] as const);
  const old = 10_000 * rng.int(6, 24);
  const premium = rng.int(3, 12);
  const costs = 1000 * rng.int(6, 24);
  const sp = 10_000 * rng.int(4, 30);
  const gr = 10_000 * rng.int(20, 90);
  const rights = (old / h1) * f1;
  const mid = old + rights;
  const extra = (mid / h2) * f2;
  const cash = rights * (10 + premium);
  const spMid = sp + rights * premium - costs;
  const need = extra * 10;
  const fromGr = need - spMid;
  const left = gr - fromGr;
  const capital = (mid + extra) * 10;
  if (!clean(rights, mid / 1000, extra, fromGr, left) || rights % 1000 !== 0 || fromGr < 10_000 || left < 20_000 || sp === gr) return null;
  const total = old * 10 + sp + gr;
  const company = pickCompany(rng);
  return {
    prompt: {
      text: `${company} had ${num(old)} equity shares of ₹ 10 each, fully paid, on 1 April 2026, and the reserves shown.\n\nOn 1 June 2026 it made a rights issue of ${WORDS[f1]} new share${f1 > 1 ? 's' : ''} for every ${WORDS[h1]} held, at ${inr(10 + premium)} a share, payable in full with the application. All shares were taken up. The costs of the issue were ${inr(costs)}, paid in cash.\n\nOn 1 December 2026 it issued ${WORDS[f2]} fully paid bonus share${f2 > 1 ? 's' : ''} for every ${WORDS[h2]} shares then held.\n\nPass the journal entries, and show the capital and reserves after the bonus issue.`,
      tables: [given([[SP, sp], [GR, gr]], ['Reserve on 1 April 2026', '₹'])],
    },
    conventions: ['The costs of the rights issue are charged to Securities Premium.', 'For the bonus shares the company uses all of its Securities Premium first, and then General Reserve.'],
    checkpoints: [
      money('cash', 'Money received from the rights issue', cash, 'Number of new shares × the full issue price.'),
      money('spMid', 'Securities Premium before the bonus issue', spMid, 'The opening balance, the premium on the rights shares, and the costs.', (own) => sp + (own.cash ?? 0) - rights * 10 - costs),
      money('need', 'Share capital issued as bonus', need, 'The rights shares get bonus shares too.'),
      money('left', 'General Reserve after the bonus issue', left, 'It pays for what the premium does not cover.', (own) => gr - Math.max(0, (own.need ?? 0) - (own.spMid ?? 0))),
      money('capital', 'Equity Share Capital after the bonus issue', capital, 'Old shares, rights shares and bonus shares, at face value.', (own) => mid * 10 + (own.need ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Working**',
          `Rights shares: ${num(old)} × ${f1} ÷ ${h1} = ${num(rights)}. Money: ${num(rights)} × ${inr(10 + premium)} = ${inr(cash)}, of which ${inr(rights * premium)} is premium.`,
          `Securities Premium before the bonus: ${num(sp)} + ${num(rights * premium)} − ${num(costs)} = ${inr(spMid)}.`,
          `Bonus shares: ${num(mid)} × ${f2} ÷ ${h2} = ${num(extra)}, or ${inr(need)}. From General Reserve: ${num(need)} − ${num(spMid)} = ${inr(fromGr)}.`,
        ].join('\n'),
      },
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${company}`, [
            { on: '1 June 2026', dr: [['Bank', cash]], cr: [['Equity Share Application', cash]], being: `application money on ${num(rights)} rights shares received` },
            { on: '1 June 2026', dr: [['Equity Share Application', cash]], cr: [['Equity Share Capital', rights * 10], [SP, rights * premium]], being: `${num(rights)} rights shares allotted` },
            { on: '1 June 2026', dr: [['Share Issue Costs', costs]], cr: [['Bank', costs]], being: 'costs of the issue paid' },
            { on: '1 June 2026', dr: [[SP, costs]], cr: [['Share Issue Costs', costs]], being: 'costs charged to the premium' },
            { on: '1 December 2026', dr: [[SP, spMid], [GR, fromGr]], cr: [['Bonus to Shareholders', need]], being: `reserves used for ${num(extra)} bonus shares` },
            { on: '1 December 2026', dr: [['Bonus to Shareholders', need]], cr: [['Equity Share Capital', need]], being: 'bonus shares issued, fully paid' },
          ]),
        ],
      },
      {
        text: '**Capital and reserves**',
        tables: [
          statement('Movement', [
            ['Equity Share Capital', old * 10, rights * 10, need, capital],
            [SP, sp, rights * premium - costs, -spMid, 0],
            [GR, gr, 0, -fromGr, left],
            ['**Total**', total, cash - costs, 0, total + cash - costs],
          ], ['1 April ₹', 'Rights issue ₹', 'Bonus issue ₹', 'After ₹']),
        ],
      },
      { text: `Only the rights issue changed the total: ${inr(cash)} came in and ${inr(costs)} was paid out.` },
    ],
    guide: [
      step(1, `${num(rights)} rights shares, and ${inr(cash)} received`),
      step(1, `Face value and premium of ${inr(rights * premium)} credited apart`),
      step(1, `Costs of ${inr(costs)} charged to the premium`),
      step(1, `${num(extra)} bonus shares, worked on the capital after the rights issue`),
      step(1, `${inr(spMid)} taken from the premium and ${inr(fromGr)} from General Reserve`),
      step(1, `Equity Share Capital of ${inr(capital)}, and General Reserve of ${inr(left)}`),
      step(1, 'Dates and narrations, and the total of capital and reserves unchanged by the bonus'),
    ],
    watch: [
      'The bonus is worked on the shares held after the rights issue.',
      'The premium on the rights shares can be used for the bonus as well.',
      'No bank entry belongs to a bonus issue.',
    ],
  };
}

export const bothUnit = unitOf(4, 'A rights issue, then a bonus', 'Journal for both issues, and the movement in capital and reserves', {
  build: buildBoth,
  verify(s) {
    const [old = NaN] = sharesInText(s);
    const a = /rights issue of (\w+) new shares? for every (\w+) held, at ₹ (\d+)/.exec(s.prompt.text);
    const b = /issued (\w+) fully paid bonus shares? for every (\w+) shares/.exec(s.prompt.text);
    const costs = grab(s, /costs of the issue were ₹ ([\d,]+)/);
    const rights = (old * wordAt(a?.[1])) / wordAt(a?.[2]);
    const price = Number(a?.[3]);
    const need = ((old + rights) * 10 * wordAt(b?.[1])) / wordAt(b?.[2]);
    const spMid = figure(s, SP) + rights * (price - 10) - costs;
    return agrees(s, { cash: rights * price, spMid, need, left: figure(s, SP) + figure(s, GR) + rights * (price - 10) - costs - need, capital: (old + rights) * 10 + need });
  },
});
