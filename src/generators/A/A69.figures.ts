/** A69 figure templates: payment, Capital Redemption Reserve, source of the premium, least new issue, bank balance, bonus shares, unpaid calls and holders who are not found. */
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { COUNT, RUPEES, amounts, count, err, figureTemplate, grab, percents, rupees } from '../C/costing.shared';
import type { Rng } from '../rng';
import { BOUND, FREE_SOURCE, fewestShares, pickCompany, preference, reserveNeeded, twoMarks, whole } from './A69.shared';

const a = (q: McqQuestion, i: number) => amounts(q)[i] ?? NaN;
const p = (q: McqQuestion, i: number) => percents(q)[i] ?? NaN;
const rate = (rng: Rng) => rng.pick([8, 9, 10, 11, 12]);
const back = (rng: Rng) => rng.pick([4, 5, 6, 8, 10]);
const number = (q: McqQuestion) => grab(q, /([\d,]+) \d+% Preference/);
const K = 10_000;

// ---------------------------------------------------------------- c5: payment and bank

const paid = figureTemplate({
  id: 'A69.paid-to-preference-shareholders',
  conceptId: 'c5',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.step(2000, 15_000, 500);
    const b = back(rng);
    const [r, d] = [rate(rng), rng.pick([2, 3, 5])];
    const face = n * 100;
    const answer = (face * (100 + b)) / 100;
    return {
      text: `${pickCompany(rng)} issued ${preference(n, r)} at a premium of ${d === b ? d + 2 : d}%. All are fully paid and are now redeemed at a premium of ${b}%. Dividends up to date have been paid. How much do the holders receive?`,
      hints: ['Which terms count today: those of the issue or those of the redemption?'],
      working: [
        { title: 'Face value', text: `${count(n)} × ₹ 100 = ${rupees(face)}` },
        { title: 'Premium', text: `${rupees(face)} × ${b}% = ${rupees(answer - face)}` },
        { title: 'Paid', text: rupees(answer) },
      ],
      explanation: 'The holders get back the face value with the premium that was agreed for the redemption.',
      answer,
      errors: [
        err(face, 'Left out the premium on redemption.', 'It is part of the agreed terms.', true),
        err((face * (100 + (d === b ? d + 2 : d))) / 100, 'Used the premium of the issue.', 'That was received long ago. The redemption has its own premium.'),
        err((face * (100 + b + r)) / 100, 'Added a year’s dividend.', 'Dividends have been paid already.'),
        err((face * (100 - b)) / 100, 'Deducted the premium.', 'It is paid on top of the face value.'),
        err(face + (face * (b + (d === b ? d + 2 : d))) / 100, 'Added both premiums.', 'Only the premium on redemption is paid.'),
      ],
    };
  },
  check: (q) => number(q) * (100 + grab(q, /redeemed at a premium of (\d+)%/)),
});

const bankLeft = figureTemplate({
  id: 'A69.bank-balance-after-the-redemption',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const redeem = K * rng.int(30, 90);
    const b = rng.pick([5, 10]);
    const shares = 1000 * rng.int(8, 30);
    const q = rng.pick([2, 5, 10]);
    const cost = K * rng.int(8, 25);
    const gain = 1000 * rng.int(5, 30);
    const pay = (redeem * (100 + b)) / 100;
    const raised = shares * (10 + q);
    const left = K * rng.int(4, 15);
    const bank = pay + left - raised - cost - gain;
    if (bank < 40_000 || bank > 12_00_000 || !whole(pay / 1000)) return null;
    return {
      text: `${pickCompany(rng)} has ${rupees(bank)} in the bank. To redeem preference shares of ${rupees(redeem)} at a premium of ${b}%, it sells investments that cost ${rupees(cost)} at a profit of ${rupees(gain)}, and issues ${count(shares)} equity shares of ₹ 10 each with a premium of ₹ ${q}. ${rupees(reserveNeeded(redeem, shares * 10))} is transferred to Capital Redemption Reserve. What is the bank balance after the redemption?`,
      conventions: ['Ignore tax and expenses.'],
      hints: ['Which of these events moves money?'],
      working: [
        { title: 'Money in', text: `${rupees(cost + gain)} from investments and ${count(shares)} × ₹ ${10 + q} = ${rupees(raised)} from the issue` },
        { title: 'Money out', text: `${rupees(redeem)} + ${b}% = ${rupees(pay)}` },
        { title: 'Balance', text: `${rupees(bank)} + ${rupees(cost + gain + raised)} − ${rupees(pay)} = ${rupees(left)}` },
      ],
      explanation: 'The transfer to Capital Redemption Reserve moves profits from one reserve to another. No money leaves the bank for it.',
      answer: left,
      errors: [
        err(left + (redeem * b) / 100, 'Left out the premium on redemption.', 'The holders are paid the face value and the premium.', true),
        err(left - shares * q, 'Left out the premium on the new shares.', 'The new holders pay it in money.'),
        err(left - gain, 'Left out the profit on the investments.', 'They were sold for cost and profit together.'),
        err(left + cost, 'Counted the cost of the investments twice.', 'It comes in once, with the selling price.'),
        err(left - 2 * gain, 'Took the profit for a loss.', 'The selling price is above the cost.'),
      ].filter((e) => e.value > 0),
    };
  },
  check: (q) => a(q, 0) + a(q, 2) + a(q, 3) + grab(q, /issues ([\d,]+) equity/) * (a(q, 4) + a(q, 5)) - (a(q, 1) * (100 + p(q, 0))) / 100,
});

const forCash = figureTemplate({
  id: 'A69.shares-to-issue-for-the-money-needed',
  conceptId: 'c5',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const redeem = K * rng.int(20, 60);
    const b = rng.pick([5, 10]);
    const q = rng.pick([2, 5, 10]);
    const answer = 1000 * rng.int(10, 35);
    const pay = (redeem * (100 + b)) / 100;
    const keep = 5000 * rng.int(4, 16);
    const sale = K * rng.int(5, 15);
    const bank = pay + keep - sale - answer * (10 + q);
    if (bank < keep || bank > 10_00_000) return null;
    return {
      text: `${pickCompany(rng)} must redeem preference shares of ${rupees(redeem)} at a premium of ${b}%. It has ${rupees(bank)} in the bank and can sell investments for ${rupees(sale)}. After the redemption ${rupees(keep)} must remain in the bank. The rest of the money comes from equity shares of ₹ 10 each with a premium of ₹ ${q}. How many must it issue?`,
      conventions: ['Profits available for dividend are large enough for Capital Redemption Reserve. The question is about money.'],
      hints: ['Money needed, less money at hand. Then divide by what one share brings in.'],
      working: [
        { title: 'Needed', text: `${rupees(pay)} to pay and ${rupees(keep)} to keep: ${rupees(pay + keep)}` },
        { title: 'At hand', text: `${rupees(bank)} + ${rupees(sale)} = ${rupees(bank + sale)}` },
        { title: 'Shares', text: `${rupees(pay + keep - bank - sale)} ÷ ₹ ${10 + q} = ${count(answer)}` },
      ],
      explanation: 'For the bank balance every rupee of the issue counts, with the premium. For Capital Redemption Reserve only the face value would count.',
      answer,
      errors: [
        err((pay + keep - bank - sale) / 10, 'Divided by the face value.', `Each share brings in ₹ ${10 + q}.`, true),
        err((pay - bank - sale) / (10 + q), 'Forgot the balance that must remain.', 'It is needed on top of the payment.'),
        err((redeem + keep - bank - sale) / (10 + q), 'Left out the premium on redemption.', 'It is paid to the holders as well.'),
        err((pay + keep - sale) / (10 + q), 'Left out the money in the bank.', 'It is used first.'),
        err((pay - keep - bank - sale) / (10 + q), 'Deducted the balance that must remain.', 'It raises the need for money.'),
      ].filter((e) => whole(e.value)),
    };
  },
  check: (q) => (a(q, 0) * (1 + p(q, 0) / 100) + a(q, 3) - a(q, 1) - a(q, 2)) / (a(q, 4) + a(q, 5)),
});

// ---------------------------------------------------------------- c2: Capital Redemption Reserve

const crr = figureTemplate({
  id: 'A69.transfer-to-capital-redemption-reserve',
  conceptId: 'c2',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.step(3000, 12_000, 500);
    const redeem = n * 100;
    const fresh = 1000 * Math.round((redeem * (0.3 + 0.4 * rng.next())) / 10_000);
    const q = rng.pick([1, 2, 3]);
    const b = back(rng);
    const answer = reserveNeeded(redeem, fresh * 10);
    if (answer <= 0) return null;
    return {
      text: `${pickCompany(rng)} redeems ${preference(n, rate(rng))} at a premium of ${b}%. For this purpose it issues ${count(fresh)} equity shares of ₹ 10 each with a premium of ₹ ${q}. The rest comes out of profits. What amount is transferred to Capital Redemption Reserve?`,
      hints: ['Compare face value with face value.'],
      working: [
        { title: 'Redeemed', text: `${count(n)} × ₹ 100 = ${rupees(redeem)}` },
        { title: 'Replaced', text: `${count(fresh)} × ₹ 10 = ${rupees(fresh * 10)}` },
        { title: 'Transfer', text: rupees(answer) },
      ],
      explanation: 'Share capital that goes out must be replaced: by new share capital, or by a reserve that is treated like it. Premiums are not share capital.',
      answer,
      errors: [
        err(redeem - fresh * (10 + q), 'Deducted the whole proceeds of the issue.', 'Only the face value of the new shares replaces capital.', true),
        err(answer + (redeem * b) / 100, 'Added the premium on redemption.', 'The reserve is for the face value of the shares redeemed.'),
        err(answer - (redeem * b) / 100, 'Deducted the premium on redemption.', 'It is borne by profits or Securities Premium and does not change the reserve.'),
        err(redeem, 'Forgot the new issue.', 'It replaces a part of the capital.'),
        err(fresh * 10, 'Gave the face value of the new shares.', 'That part needs no reserve.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => number(q) * 100 - grab(q, /issues ([\d,]+) equity/) * 10,
});

const fromProceeds = figureTemplate({
  id: 'A69.reserve-when-the-proceeds-are-given',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const q = rng.pick([20, 25, 50, 60]);
    const nominal = K * rng.int(12, 50);
    const redeem = K * rng.int(30, 95);
    const got = (nominal * (100 + q)) / 100;
    const answer = redeem - nominal;
    const b = back(rng);
    if (answer < 50_000 || redeem - got < 20_000) return null;
    return {
      text: `${pickCompany(rng)} redeems preference shares of ${rupees(redeem)} at a premium of ${b}%. A new issue of equity shares at a premium of ${q}% has brought in ${rupees(got)} for this purpose. What must be transferred from profits to Capital Redemption Reserve?`,
      hints: ['How much of the money raised is face value?'],
      working: [
        { title: 'Face value of the new shares', text: `${rupees(got)} × 100/${100 + q} = ${rupees(nominal)}` },
        { title: 'Transfer', text: `${rupees(redeem)} − ${rupees(nominal)} = ${rupees(answer)}` },
      ],
      explanation: 'The premium on the new shares goes to Securities Premium. It does not replace share capital.',
      answer,
      errors: [
        err(redeem - got, 'Deducted all the money raised.', 'It contains a premium, which is not share capital.', true),
        err(redeem - (got * (100 - q)) / 100, `Took ${q}% off the proceeds.`, `The premium is ${q}% of the face value and not of the proceeds.`),
        err(answer + (redeem * b) / 100, 'Added the premium on redemption.', 'The reserve is for face value only.'),
        err(nominal, 'Gave the face value of the new shares.', 'That part needs no reserve.'),
        err((redeem * (100 + b)) / 100 - got, 'Compared the money paid with the money raised.', 'The reserve compares face values.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => a(q, 0) - (a(q, 1) * 100) / (100 + p(q, 1)),
});

// ---------------------------------------------------------------- c3: source of the premium

const premiumFromProfits = figureTemplate({
  id: 'A69.premium-that-profits-must-bear',
  conceptId: 'c3',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const redeem = K * rng.int(30, 95);
    const b = rng.pick([5, 8, 10]);
    const premium = (redeem * b) / 100;
    const fresh = 1000 * rng.int(4, 14);
    const q = rng.pick([1, 2, 3]);
    const old = 1000 * rng.int(4, 20);
    const answer = premium - old - fresh * q;
    if (answer < 3000) return null;
    return {
      text: `${pickCompany(rng)} redeems preference shares of ${rupees(redeem)} at a premium of ${b}%. Its Securities Premium stands at ${rupees(old)}. Before the redemption it issues ${count(fresh)} equity shares of ₹ 10 each with a premium of ₹ ${q}. How much of the premium on redemption is charged to profits?`,
      conventions: [FREE_SOURCE],
      hints: ['What does Securities Premium contain on the day of redemption?'],
      working: [
        { title: 'Premium on redemption', text: `${rupees(redeem)} × ${b}% = ${rupees(premium)}` },
        { title: 'Securities Premium', text: `${rupees(old)} + ${count(fresh)} × ₹ ${q} = ${rupees(old + fresh * q)}` },
        { title: 'Charged to profits', text: rupees(answer) },
      ],
      explanation: 'The premium on the new shares is received before the redemption, so it can be used too. Profits bear only what is left.',
      answer,
      errors: [
        err(premium - old, 'Left out the premium on the new shares.', 'It is in Securities Premium before the redemption takes place.', true),
        err(premium, 'Charged the whole premium to profits.', 'The note lets the company use Securities Premium first.'),
        err(((redeem - fresh * 10) * b) / 100 - old - fresh * q, 'Worked the premium only on the part that new shares do not replace.', 'All the shares redeemed carry the premium.'),
        err(old + fresh * q, 'Gave the part that Securities Premium bears.', 'The question asks for the rest.'),
        err(premium - fresh * q, 'Left out the old balance of Securities Premium.', 'It is used as well.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => (a(q, 0) * p(q, 0)) / 100 - a(q, 1) - grab(q, /issues ([\d,]+) equity/) * a(q, 3),
});

// ---------------------------------------------------------------- c4: the least new issue

const atPar = figureTemplate({
  id: 'A69.fewest-shares-at-par',
  conceptId: 'c4',
  difficulty: 'medium',
  format: COUNT,
  build(rng) {
    const answer = 1000 * rng.int(8, 40);
    const redeem = K * rng.int(30, 90);
    const profits = redeem - answer * 10;
    const b = rng.pick([5, 10]);
    const premium = (redeem * b) / 100;
    const sp = premium + 1000 * rng.int(2, 25);
    const general = 5000 * Math.round((profits * (0.4 + 0.3 * rng.next())) / 5000);
    if (profits < 60_000 || general <= 0 || general >= profits) return null;
    return {
      text: `${pickCompany(rng)} will redeem preference shares of ${rupees(redeem)} at a premium of ${b}%. It has General Reserve of ${rupees(general)}, Surplus in Statement of Profit and Loss of ${rupees(profits - general)} and Securities Premium of ${rupees(sp)}. It uses all its profits and issues as few equity shares of ₹ 10 each as possible, at par. How many are these?`,
      conventions: [FREE_SOURCE],
      hints: ['Does the premium on redemption touch the profits here?'],
      working: [
        { title: 'Premium on redemption', text: `${rupees(premium)}, borne by Securities Premium` },
        { title: 'Profits for the face value', text: `${rupees(general)} + ${rupees(profits - general)} = ${rupees(profits)}` },
        { title: 'New shares', text: `(${rupees(redeem)} − ${rupees(profits)}) ÷ ₹ 10 = ${count(answer)}` },
      ],
      explanation: 'The face value is covered by profits, which go to Capital Redemption Reserve, and by the face value of new shares.',
      answer,
      errors: [
        err((redeem - profits - sp) / 10, 'Used Securities Premium for the face value.', 'It may bear the premium on redemption. It is not a profit available for dividend.', true),
        err((redeem - profits + premium) / 10, 'Charged the premium on redemption to profits.', 'Securities Premium is enough to bear it.'),
        err((redeem - general) / 10, 'Used General Reserve only.', 'The surplus is available for dividend as well.'),
        err((redeem - profits - (sp - premium)) / 10, 'Used the rest of Securities Premium for the face value.', 'It is not available for dividend, so it cannot go to Capital Redemption Reserve.'),
        err(redeem / 10, 'Replaced all the capital by new shares.', 'Profits can cover a part through Capital Redemption Reserve.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => (a(q, 0) - a(q, 1) - a(q, 2)) / 10,
});

const atPremium = figureTemplate({
  id: 'A69.fewest-shares-at-a-premium',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const n = 1000 * rng.int(8, 40);
    const q = rng.pick([1, 2, 4, 5]);
    const redeem = K * rng.int(40, 95);
    const premium = redeem / 10;
    const sp = 1000 * rng.int(0, 15);
    // The new premium does not suffice, so profits bear a part of the premium on redemption.
    const profits = redeem + premium - sp - n * (10 + q);
    const short = premium - sp - n * q;
    if (short < 3000 || profits < 60_000 || sp === 0) return null;
    const answer = fewestShares({ redeem, premium, profits, securitiesPremium: sp, face: 10, usable: q });
    if (answer !== n) return null;
    const simple = (redeem - profits) / 10;
    return {
      text: `${pickCompany(rng)} will redeem preference shares of ${rupees(redeem)} at a premium of 10%. Profits available for dividend are ${rupees(profits)}, and Securities Premium stands at ${rupees(sp)}. New equity shares of ₹ 10 each can be issued at a premium of ${rupees(q)}. What is the lowest number of new shares with which the redemption is allowed?`,
      conventions: [FREE_SOURCE],
      hints: ['Let the number be N. The premium on redemption not covered by Securities Premium, old and new, lowers the profits.'],
      working: [
        { title: 'Left for profits', text: `Premium on redemption ${rupees(premium)} − ${rupees(sp)} − ${rupees(q)} × N` },
        { title: 'Condition', text: `₹ 10 × N + ${rupees(profits)} − (${rupees(premium - sp)} − ${rupees(q)} × N) = ${rupees(redeem)}` },
        { title: 'Number', text: `₹ ${10 + q} × N = ${rupees(n * (10 + q))}, so N = ${count(n)}` },
      ],
      explanation: 'Each new share helps twice: its face value replaces capital, and its premium saves profits. So the two must be worked out together.',
      answer,
      errors: [
        err(simple, 'Took all the profits for the face value.', 'Securities Premium is not enough, so profits must bear a part of the premium on redemption.', true),
        err((redeem - profits + premium - sp) / 10, 'Left out the premium on the new shares.', 'It goes to Securities Premium and can bear the premium on redemption.'),
        err((redeem - profits - sp) / 10, 'Used Securities Premium for the face value.', 'It may bear the premium on redemption. It is not a profit available for dividend.'),
        err((redeem - profits) / (10 + q), 'Used the premium on the new shares for the face value.', 'It first has to bear the premium on redemption, which must be counted too.'),
        err((redeem - profits + premium) / (10 + q), 'Left out the old balance of Securities Premium.', 'It is used for the premium on redemption.'),
        err((redeem - profits + premium) / 10, 'Charged the whole premium on redemption to profits.', 'The note lets the company use Securities Premium first.'),
      ].filter((e) => whole(e.value) && e.value > 0 && Math.abs(e.value - n) > 1),
    };
  },
  check: (q) => (a(q, 0) * 1.1 - a(q, 1) - a(q, 2)) / (a(q, 3) + a(q, 4)),
});

const bound = figureTemplate({
  id: 'A69.fewest-shares-when-profits-bear-the-premium',
  conceptId: 'c4',
  difficulty: 'complex',
  format: COUNT,
  build(rng) {
    const n = 1000 * rng.int(8, 40);
    const redeem = K * rng.int(40, 95);
    const b = rng.pick([5, 10]);
    const premium = (redeem * b) / 100;
    const profits = redeem + premium - n * 10;
    const sp = 1000 * rng.int(8, 30);
    const q = rng.pick([2, 5]);
    if (profits < 80_000 || profits <= premium) return null;
    const answer = fewestShares({ redeem, premium, profits, securitiesPremium: 0, face: 10, usable: 0 });
    return {
      text: `${pickCompany(rng)} will redeem preference shares of ${rupees(redeem)} at a premium of ${b}%. Profits available for dividend are ${rupees(profits)}, and Securities Premium stands at ${rupees(sp)}. New equity shares of ₹ 10 each will be issued at a premium of ₹ ${q}. How many new shares are needed at the least?`,
      conventions: [BOUND],
      hints: ['What is left of the profits for the face value?'],
      working: [
        { title: 'Premium on redemption', text: `${rupees(premium)}, borne by profits` },
        { title: 'Left for the face value', text: `${rupees(profits)} − ${rupees(premium)} = ${rupees(profits - premium)}` },
        { title: 'New shares', text: `(${rupees(redeem)} − ${rupees(profits - premium)}) ÷ ₹ 10 = ${count(answer)}` },
      ],
      explanation: 'Such a company may not use Securities Premium, old or new, for the premium on redemption. So its profits have two tasks.',
      answer,
      errors: [
        err((redeem - profits) / 10, 'Took all the profits for the face value.', 'They must bear the premium on redemption first.', true),
        err((redeem - profits + premium) / (10 + q), 'Divided by the issue price.', 'Only the face value of a new share replaces capital, and its premium may not be used here.'),
        err((redeem - profits + premium - sp) / 10, 'Used Securities Premium.', 'The note says that profits must bear the premium.'),
        err((redeem + 2 * premium - profits) / 10, 'Charged the premium twice.', 'It lowers the profits once.'),
        err((redeem - premium) / 10, 'Left out the profits.', 'What remains of them after the premium goes to Capital Redemption Reserve.'),
      ].filter((e) => whole(e.value) && e.value > 0 && Math.abs(e.value - n) > 1),
    };
  },
  check: (q) => (a(q, 0) + (a(q, 0) * p(q, 0)) / 100 - a(q, 1)) / 10,
});

// ---------------------------------------------------------------- c6: bonus shares

const RATIOS = [2, 4, 5, 8, 10] as const;
const crrLeft = figureTemplate({
  id: 'A69.reserve-left-after-a-bonus-issue',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const held = 5000 * rng.int(8, 60);
    const k = rng.pick(RATIOS);
    const bonus = (held / k) * 10;
    const has = K * Math.round((bonus * (1.2 + 0.9 * rng.next())) / K);
    const answer = has - bonus;
    if (!whole(held / k) || answer < 20_000) return null;
    const fresh = 1000 * rng.int(4, 12);
    if (held <= fresh * 2) return null;
    return {
      text: `After redeeming its preference shares, ${pickCompany(rng)} has a Capital Redemption Reserve of ${rupees(has)}. It now has ${count(held)} equity shares of ₹ 10 each, fully paid, of which ${count(fresh)} were issued for the redemption. It gives one bonus share for every ${k} shares held, out of this reserve. All shares take part. What is the balance of the reserve afterwards?`,
      hints: ['How many bonus shares are issued, and what is the face value of each?'],
      working: [
        { title: 'Bonus shares', text: `${count(held)} ÷ ${k} = ${count(held / k)}` },
        { title: 'Used', text: `${count(held / k)} × ₹ 10 = ${rupees(bonus)}` },
        { title: 'Balance', text: rupees(answer) },
      ],
      explanation: 'Capital Redemption Reserve may be used for fully paid bonus shares. What was a reserve then becomes share capital.',
      answer,
      errors: [
        err(has - ((held - fresh) / k) * 10, 'Left out the shares of the new issue.', 'All shares take part in the bonus issue.', true),
        err(bonus, 'Gave the reserve that was used.', 'The question asks for what remains.'),
        err(has - (held / (k + 1)) * 10, `Took one bonus share in ${k + 1}.`, `One is given for every ${k} shares held.`),
        err(has - held / k, 'Deducted the number of shares.', 'Each bonus share uses ₹ 10.'),
        err(has - ((held + fresh) / k) * 10, 'Counted the new shares twice.', 'The number given includes them.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => a(q, 0) - (grab(q, /now has ([\d,]+) equity/) / grab(q, /for every (\d+) shares/)) * a(q, 1),
});

const otherReserve = figureTemplate({
  id: 'A69.general-reserve-needed-for-the-bonus',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const redeem = K * rng.int(20, 60);
    const fresh = 1000 * rng.int(6, 25);
    const old = 5000 * rng.int(16, 60);
    const k = rng.pick([2, 4, 5]);
    const made = reserveNeeded(redeem, fresh * 10);
    const all = old + fresh;
    const bonus = (all / k) * 10;
    const answer = bonus - made;
    const q = rng.pick([2, 5]);
    if (made < 40_000 || answer < 20_000 || !whole(all / k)) return null;
    return {
      text: `${pickCompany(rng)} had ${count(old)} equity shares of ₹ 10 each. To redeem preference shares of ${rupees(redeem)} at par, it issued ${count(fresh)} more at a premium of ₹ ${q}, and used profits for the rest. Afterwards it gave one bonus share for every ${k} equity shares held, new ones included. Capital Redemption Reserve was used first, and General Reserve for the rest. How much General Reserve did the bonus issue use?`,
      hints: ['Find the reserve created by the redemption, and the face value of the bonus shares.'],
      working: [
        { title: 'Capital Redemption Reserve', text: `${rupees(redeem)} − ${rupees(fresh * 10)} = ${rupees(made)}` },
        { title: 'Bonus shares', text: `${count(all)} ÷ ${k} = ${count(all / k)}, or ${rupees(bonus)}` },
        { title: 'General Reserve', text: `${rupees(bonus)} − ${rupees(made)} = ${rupees(answer)}` },
      ],
      explanation: 'Capital Redemption Reserve has only one use, fully paid bonus shares. So it is wise to use it before reserves that could also pay dividends.',
      answer,
      errors: [
        err((old / k) * 10 - made, 'Gave the bonus on the old shares only.', 'The question includes the new shares.', true),
        err(bonus - (redeem - fresh * (10 + q)), 'Deducted the premium on the new shares from the reserve.', 'The reserve depends on face values only.'),
        err(bonus, 'Left out Capital Redemption Reserve.', 'It is used first.'),
        err(Math.abs(bonus - redeem), 'Took the whole face value redeemed for the reserve.', 'New shares replaced a part of it.'),
        err(made, 'Gave the reserve that was created.', 'That part is used first. The question asks for the rest.'),
      ].filter((e) => whole(e.value) && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => {
    const fresh = grab(q, /issued ([\d,]+) more/);
    return ((grab(q, /had ([\d,]+) equity/) + fresh) / grab(q, /for every (\d+) equity/)) * 10 - (a(q, 1) - fresh * 10);
  },
});

// ---------------------------------------------------------------- c7: unpaid calls and holders who are not found

const lastCall = figureTemplate({
  id: 'A69.call-before-the-redemption',
  conceptId: 'c7',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const n = rng.step(2000, 12_000, 500);
    const called = rng.pick([60, 70, 75, 80]);
    const b = back(rng);
    const answer = n * (100 - called);
    return {
      text: `${pickCompany(rng)} has ${preference(n, rate(rng))}, on which ₹ ${called} has been called and paid. It wants to redeem all of them at a premium of ${b}%. How much must it call from the holders first?`,
      hints: ['What does the law say about shares that are only partly paid?'],
      working: [{ title: 'Call', text: `${count(n)} × (₹ 100 − ₹ ${called}) = ${rupees(answer)}` }],
      explanation: 'Only fully paid preference shares can be redeemed. So the rest of the face value is called and received before the redemption.',
      answer,
      errors: [
        err(n * called, 'Gave what has been paid.', 'The part that is still unpaid must be called.', true),
        err(n * (100 - called) + n * b, 'Added the premium on redemption.', 'The company pays that premium. It does not call it.'),
        err(n * b, 'Took the premium on redemption for the call.', 'The company pays that premium to the holders.'),
        err(n * (100 - called) - n * b, 'Set the premium on redemption against the call.', 'The call is made in full, and the premium is paid with the face value later.'),
        err((n * (100 - called)) / 2, 'Called only half of the rest.', 'The shares must be fully paid.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) > 1),
    };
  },
  check: (q) => number(q) * (a(q, 0) - a(q, 1)),
});

const untraced = figureTemplate({
  id: 'A69.paid-when-some-holders-are-not-found',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.step(3000, 12_000, 500);
    const lost = rng.step(100, 900, 100);
    const b = back(rng);
    const fresh = 1000 * rng.int(5, 20);
    const answer = (n - lost) * (100 + b);
    if (fresh * 10 >= n * 100) return null;
    return {
      text: `${pickCompany(rng)} redeems ${preference(n, rate(rng))}, fully paid, at a premium of ${b}%. Holders of ${count(lost)} of them cannot be found. How much is paid out now?`,
      hints: ['The shares of these holders are redeemed too. But is money paid for them?'],
      working: [
        { title: 'Holders who are paid', text: `${count(n)} − ${count(lost)} = ${count(n - lost)} shares` },
        { title: 'Paid', text: `${count(n - lost)} × ₹ ${100 + b} = ${rupees(answer)}` },
      ],
      explanation: `All the shares are redeemed. The ${rupees(lost * (100 + b))} due to the holders who are not found stays in the books as a liability until they claim it.`,
      answer,
      errors: [
        err(n * (100 + b), 'Paid all the holders.', 'The holders who cannot be found receive nothing for now.', true),
        err((n - lost) * 100, 'Left out the premium.', 'The holders who are paid get it.'),
        err(n * (100 + b) - lost * b, 'Kept back only the premium.', 'The face value of these shares is not paid out either.'),
        err(n * (100 + b) - lost * 100, 'Kept back only the face value.', 'The premium on these shares is not paid out either.'),
        err((n - lost) * 100 + n * b, 'Paid the premium to all.', 'Holders who are not found get neither face value nor premium now.'),
      ].filter((e) => Math.abs(e.value - answer) / answer > 0.005),
    };
  },
  check: (q) => (number(q) - grab(q, /Holders of ([\d,]+) of them/)) * (100 + grab(q, /premium of (\d+)%/)),
});

const inArrears = figureTemplate({
  id: 'A69.reserve-when-some-calls-are-unpaid',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const n = rng.step(4000, 12_000, 500);
    const unpaid = rng.step(200, 1200, 100);
    const due = rng.pick([20, 25, 30]);
    const b = back(rng);
    const fresh = 1000 * Math.round((n * 100 * (0.25 + 0.4 * rng.next())) / 10_000);
    const q = rng.pick([1, 2]);
    const good = n - unpaid;
    const answer = reserveNeeded(good * 100, fresh * 10);
    if (answer < 40_000) return null;
    return {
      text: `${pickCompany(rng)} has ${preference(n, rate(rng))}, all called up. A final call of ₹ ${due} is still unpaid on ${count(unpaid)} of them. The company redeems those that the law allows it to redeem, at a premium of ${b}%, and issues ${count(fresh)} equity shares of ₹ 10 each with a premium of ₹ ${q} for this purpose. What is transferred to Capital Redemption Reserve?`,
      hints: ['Which preference shares cannot be redeemed today?'],
      working: [
        { title: 'Can be redeemed', text: `${count(n)} − ${count(unpaid)} = ${count(good)} shares, or ${rupees(good * 100)}` },
        { title: 'New share capital', text: `${count(fresh)} × ₹ 10 = ${rupees(fresh * 10)}` },
        { title: 'Transfer', text: rupees(answer) },
      ],
      explanation: 'Shares with an unpaid call are not fully paid, so they stay. The reserve is worked on the shares that are redeemed.',
      answer,
      errors: [
        err(n * 100 - fresh * 10, 'Redeemed all the shares.', 'Shares with an unpaid call cannot be redeemed.', true),
        err(good * 100 - fresh * (10 + q), 'Deducted the premium on the new shares as well.', 'Only their face value replaces capital.'),
        err(n * 100 - unpaid * due - fresh * 10, 'Deducted only the unpaid call.', 'A share that is not fully paid is left out as a whole.'),
        err(good * (100 + b) - fresh * 10, 'Added the premium on redemption.', 'The reserve is for face value only.'),
        err(good * 100, 'Forgot the new issue.', 'It replaces a part of the capital.'),
      ].filter((e) => e.value > 0 && Math.abs(e.value - answer) / answer > 0.005),
    };
  },
  check: (q) => (number(q) - grab(q, /unpaid on ([\d,]+) of them/)) * 100 - grab(q, /issues ([\d,]+) equity/) * 10,
});

export const figureTemplates: Template[] = [
  paid, crr, lastCall,
  fromProceeds, premiumFromProfits, atPar, crrLeft, untraced,
  atPremium, bound, bankLeft, forCash, otherReserve, inArrears,
].map(twoMarks);
