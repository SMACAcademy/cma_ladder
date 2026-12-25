/** V22 templates on convertible bonds (c6, c7) and warrants (c8). */
import { annuityFactor, pvFactor } from '@/engine/finance/investment';
import { convertibleFloor, paybackYears, premiumOver, priceAfterWarrants, warrantFloor } from '@/engine/investment/convertibles';
import { roundTo } from '@/engine/math/round';
import type { Template } from '../api';
import {
  FACE, PAISE, PERCENT, RUPEES, USE_FACTORS, YEARLY, YEARS, computedTextTemplate, dec, err, factorTable, factorText, figureTemplate, grab, keyed, near, p2, paise, patiently, percents, pickBuyer, pickIssuer, printedFactor,
  rupees, twoMarks,
} from './V22.shared';

const plain = (x: number): string => rupees(x).replace('₹ ', '');

// ---------------------------------------------------------------- c6

const premiumEach = figureTemplate({
  id: 'V22.premium-for-one-share-from-the-conversion-price',
  conceptId: 'c6',
  difficulty: 'easy',
  format: PAISE,
  build(rng) {
    const face = rng.pick([1000, 2000, 5000]);
    const k = rng.pick([40, 50, 80, 100, 125, 200, 250]);
    const ratio = face / k;
    const share = Math.round(k * (rng.int(72, 112) / 100));
    const price = Math.round((ratio * share * (rng.int(108, 128) / 100)) / 10) * 10;
    const answer = price / ratio - share;
    if (!Number.isInteger(ratio) || answer < 2 || share === k || price === face) return null;
    return {
      text: `A convertible bond of ${pickIssuer(rng)} has a face value of ${rupees(face)}. The holder may change it into shares at a conversion price of ${rupees(k)}, reckoned on the face value. The bond costs ${rupees(price)}, and the share stands at ${rupees(share)}. How much more does a buyer of the bond pay for **each share** than a buyer in the share market?`,
      conventions: ['The bond is changed as a whole. Ignore costs.'],
      hints: ['How many shares does one bond bring? This is the conversion ratio.'],
      working: [
        { title: 'Conversion ratio', text: `${plain(face)} ÷ ${plain(k)} = ${plain(ratio)} shares` },
        { title: 'Price of a share through the bond', text: `${rupees(price)} ÷ ${plain(ratio)} = ${paise(price / ratio)}` },
        { title: 'Premium', text: `${paise(price / ratio)} − ${rupees(share)} = ${paise(answer)}` },
      ],
      explanation: 'The conversion price only fixes the number of shares. What a share really costs through the bond follows from the price of the bond today.',
      answer,
      errors: keyed(rng, [
        err(Math.abs(k - share), 'Compared the conversion price with the share.', `The buyer pays ${rupees(price)} for the bond, and not ${rupees(face)}.`),
        err(price - ratio * share, 'Gave the premium for the whole bond.', `Divide it by ${plain(ratio)} shares.`),
        err(price / ratio, 'Gave the price of a share through the bond.', 'Take the market price of the share off.'),
        err(Math.abs(price - face) / ratio, 'Compared the bond with its face value.', 'The question asks for the gap to the share market.'),
        err((price - ratio * share) / k, 'Divided the premium by the conversion price.', `One bond brings ${plain(ratio)} shares.`),
      ], 5),
    };
  },
  check(q) {
    const [face, k, price, share] = [/face value of ₹ ([\d,]+\d)/, /price of ₹ ([\d,]+\d)/, /costs ₹ ([\d,]+\d)/, /stands at ₹ ([\d,]+\d)/].map((x) => grab(q, x)) as [number, number, number, number];
    return (price * k) / face - share;
  },
});

const floorPrice = figureTemplate({
  id: 'V22.least-worth-of-a-convertible',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = rng.int(4, 9);
    const c = rng.int(5, 8);
    const y = c + rng.int(2, 5);
    const ratio = rng.pick([4, 5, 8, 10, 20]);
    const straight = near(c * 10 * annuityFactor(y, n, 3) + FACE * pvFactor(y, n, 3));
    const share = Math.round((straight / ratio) * (rng.pick([82, 88, 93, 107, 112, 118]) / 100));
    const worth = ratio * share;
    if (Math.abs(worth - straight) < 25 || Math.abs(worth - FACE) < 15) return null;
    const answer = convertibleFloor(ratio, share, straight);
    const asShares = worth > straight;
    return {
      text: `A convertible bond of ${pickIssuer(rng)} pays ${c}% a year on a face value of ${rupees(FACE)} and is repaid at face value in ${n} years. Until then the holder may change it into ${ratio} shares at any time. A share costs ${rupees(share)}. Plain bonds of the same quality yield ${y}%. Below which price should the convertible **not** fall today?`,
      tables: [factorTable([y], [n], [n])],
      conventions: [YEARLY, USE_FACTORS, 'Round the answer to the nearest rupee.'],
      hints: ['What is it worth as a plain bond, and what as shares?', 'The holder may choose the better of the two.'],
      working: [
        { title: 'As a plain bond', text: `${c * 10} × ${factorText(annuityFactor(y, n, 3))} + 1,000 × ${factorText(pvFactor(y, n, 3))} = ${rupees(straight)}` },
        { title: 'As shares', text: `${ratio} × ${rupees(share)} = ${rupees(worth)}` },
        { title: 'The larger one', text: rupees(answer) },
      ],
      explanation: `Below ${rupees(answer)} buyers would step in, ${asShares ? 'change the bond into shares and sell them' : 'since a plain bond with the same payments costs that much'}. The market price is mostly higher, as the right to choose later has a worth of its own.`,
      answer,
      errors: keyed(rng, [
        err(Math.min(worth, straight), 'Took the smaller worth.', 'The holder may choose, so the larger one sets the limit.'),
        err(FACE, 'Took the face value.', `It is paid only in ${n} years.`),
        err((worth + straight) / 2, 'Took the average of both.', 'The holder has one or the other, and takes the better one.'),
        err(c * 10 * annuityFactor(y, n, 3) + worth, 'Added coupons and shares.', 'After the change there are no more coupons. This would count both ways at once.'),
        err(FACE * pvFactor(y, n, 3) + worth, 'Added the repayment to the shares.', 'Whoever takes the shares is not repaid.'),
      ], 3),
    };
  },
  check(q) {
    const [c = NaN, y = NaN] = percents(q);
    const n = grab(q, /in (\d+) years/);
    return Math.max(near(10 * c * printedFactor(q, y, `each of ${n}`) + FACE * printedFactor(q, y, `after ${n}`)), grab(q, /into (\d+) shares/) * grab(q, /share costs ₹ ([\d,]+\d|\d)/));
  },
});

const downside = figureTemplate({
  id: 'V22.fall-down-to-the-worth-as-a-plain-bond',
  conceptId: 'c6',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const c = rng.int(4, 7);
    const y = c + rng.int(3, 6);
    const n = rng.int(3, 8);
    const straight = near(c * 10 * annuityFactor(y, n, 3) + FACE * pvFactor(y, n, 3));
    const ratio = rng.pick([5, 8, 10, 20]);
    const share = Math.round(((FACE / ratio) * rng.int(88, 118)) / 100);
    const price = Math.round((ratio * share * rng.int(106, 120)) / 1000) * 10;
    if (price < straight * 1.08 || ratio * share <= straight) return null;
    const answer = (1 - straight / price) * 100;
    const premium = premiumOver(price, straight);
    return {
      text: `A convertible bond costs ${rupees(price)}. It pays ${c}% a year on ${rupees(FACE)}, is repaid at face value in ${n} years, and can be changed into ${ratio} shares, which cost ${rupees(share)} each. Plain bonds of the same quality yield ${y}%. Suppose the shares lose nearly all their worth tomorrow, while the issuer can still pay its debts and yields do not move. How many per cent of the price would a buyer of today lose at most?`,
      tables: [factorTable([y], [n], [n])],
      conventions: [YEARLY, USE_FACTORS],
      hints: ['What is left if the right to shares is worth nothing?'],
      working: [
        { title: 'Worth as a plain bond', text: `${c * 10} × ${factorText(annuityFactor(y, n, 3))} + 1,000 × ${factorText(pvFactor(y, n, 3))} = ${rupees(straight)}` },
        { title: 'Loss', text: `(${plain(price)} − ${plain(straight)}) ÷ ${plain(price)} = ${p2(answer)}` },
      ],
      explanation: `The worth as a plain bond is the floor. It is no firm floor, though: it sinks if yields rise or if the issuer gets into trouble, and that often comes with a fall of the shares.`,
      answer,
      errors: keyed(rng, [
        err(premium, 'Related the loss to the worth as a plain bond.', `This is the premium over that worth. The buyer has paid ${rupees(price)}, so the loss is a part of this.`),
        err((1 - (ratio * share) / price) * 100, 'Took the worth as shares for the floor.', 'The shares have lost nearly all their worth. What is left is the plain bond.'),
        err(Math.abs(1 - FACE / price) * 100, 'Took the face value for the floor.', `It is paid only in ${n} years.`),
        err((1 - (FACE * pvFactor(y, n, 3)) / price) * 100, 'Left the coupons out.', 'They go on until the bond is repaid.'),
        err(100, 'Took all to be lost.', 'The holder still has a bond.'),
      ], 2),
    };
  },
  check(q) {
    const [c = NaN, y = NaN] = percents(q);
    const n = grab(q, /in (\d+) years/);
    const price = grab(q, /costs ₹ ([\d,]+\d)\. It pays/);
    return ((price - near(10 * c * printedFactor(q, y, `each of ${n}`) + FACE * printedFactor(q, y, `after ${n}`))) / price) * 100;
  },
});

// ---------------------------------------------------------------- c7

const payback = figureTemplate({
  id: 'V22.years-until-the-premium-is-earned-back',
  conceptId: 'c7',
  difficulty: 'medium',
  format: YEARS,
  build: patiently((rng) => {
    const ratio = rng.pick([4, 5, 8, 10, 20, 25]);
    const c = rng.int(5, 11);
    const share = Math.round((rng.int(80, 110) * 10) / ratio);
    const dividend = roundTo((share * rng.int(8, 30)) / 1000, 0);
    const price = Math.round((ratio * share * rng.int(106, 124)) / 1000) * 10;
    const [more, extra] = [c * 10 - ratio * dividend, price - ratio * share];
    const answer = paybackYears({ price, ratio, coupon: c * 10 }, { price: share, dividend });
    if (dividend < 1 || more < 10 || extra < 20 || answer < 1.2 || answer > 7) return null;
    return {
      text: `A convertible bond of ${pickIssuer(rng)} costs ${rupees(price)} and pays ${c}% a year on a face value of ${rupees(FACE)}. It can be changed into ${ratio} shares. A share costs ${rupees(share)} and pays a dividend of ${rupees(dividend)} a year. ${pickBuyer(rng)} would like to own the shares and could buy them at once or through the bond. After how many years has the higher income of the bond paid for its higher price?`,
      conventions: ['Coupon and dividend stay the same. No interest is reckoned on them. Compare one bond with the shares that it can be changed into.'],
      hints: ['How much more does the bond cost than its shares, and how much more does it bring each year?'],
      working: [
        { title: 'Higher price', text: `${rupees(price)} − ${ratio} × ${rupees(share)} = ${rupees(extra)}` },
        { title: 'Higher income a year', text: `${rupees(c * 10)} − ${ratio} × ${rupees(dividend)} = ${rupees(more)}` },
        { title: 'Break-even period', text: `${rupees(extra)} ÷ ${rupees(more)} = ${dec(answer, 1)} years` },
      ],
      explanation: `This is the break-even period, or premium payback period. If the issuer can call the bond earlier than that, the premium may never be earned back.`,
      answer,
      errors: keyed(rng, [
        err(extra / (c * 10), 'Left out the dividends that are given up.', `The shares would bring ${rupees(ratio * dividend)} a year.`),
        err(Math.abs(price - FACE) / more, 'Compared the price with the face value.', `The other choice is to buy ${ratio} shares for ${rupees(ratio * share)}.`),
        err(extra / Math.abs(c * 10 - dividend), 'Took off the dividend of one share only.', `One bond stands for ${ratio} shares.`),
        err(extra / (c * 10 + ratio * dividend), 'Added the dividends to the coupon.', 'The holder of the bond gets no dividend.'),
        err(price / more, 'Divided the whole price.', 'Only the extra price has to be earned back.'),
      ], 2),
    };
  }, 60),
  check(q) {
    const [price, ratio, share, dividend] = [/costs ₹ ([\d,]+\d) and pays/, /into (\d+) shares/, /share costs ₹ ([\d,]+\d|\d)/, /dividend of ₹ (\d+)/].map((x) => grab(q, x)) as [number, number, number, number];
    return (price / ratio - share) / ((10 * (percents(q)[0] as number)) / ratio - dividend);
  },
});

const forcing = figureTemplate({
  id: 'V22.share-price-for-a-forced-conversion',
  conceptId: 'c7',
  difficulty: 'medium',
  format: PAISE,
  build(rng) {
    const face = rng.pick([1000, 1000, 5000]);
    const k = rng.pick([40, 50, 80, 100, 125, 200, 250]);
    const ratio = face / k;
    const call = face * (1 + rng.pick([3, 4, 5, 6, 8]) / 100);
    const cushion = rng.pick([10, 15, 20, 25]);
    if (!Number.isInteger(ratio)) return null;
    const least = call / ratio;
    const answer = least * (1 + cushion / 100);
    return {
      text: `${pickIssuer(rng)} has convertible bonds with a face value of ${rupees(face)} and a conversion price of ${rupees(k)}, reckoned on the face value. It may call them at ${rupees(call)}, and the holders then have a month to change them into shares instead. The company wants shares to be taken, and not cash to be paid. It will call only when the worth as shares lies ${cushion}% above the call price, so that a fall of the share within the month does no harm. At which share price will it call?`,
      hints: ['How many shares does a bond bring?', `The shares of one bond must be worth ${cushion}% more than ${rupees(call)}.`],
      working: [
        { title: 'Conversion ratio', text: `${plain(face)} ÷ ${plain(k)} = ${plain(ratio)} shares` },
        { title: 'Worth wanted', text: `${rupees(call)} × ${dec(1 + cushion / 100, 2)} = ${paise(call * (1 + cushion / 100))}` },
        { title: 'Share price', text: `${paise(call * (1 + cushion / 100))} ÷ ${plain(ratio)} = ${paise(answer)}` },
      ],
      explanation: `From ${paise(least)} on, holders do better with shares than with ${rupees(call)} in cash. The call then forces them to choose the shares. The ${cushion}% guard against a fall before they have decided.`,
      answer,
      errors: keyed(rng, [
        err(least, 'Left out the margin for safety.', `The worth as shares must lie ${cushion}% above the call price.`),
        err(k * (1 + cushion / 100), 'Started from the conversion price.', `The holders compare their shares with the call price of ${rupees(call)}.`),
        err(k, 'Gave the conversion price.', 'It only fixes the number of shares.'),
        err(least / (1 - cushion / 100), 'Took the margin as a part of the higher worth.', `${cushion}% above the call price means the call price × ${dec(1 + cushion / 100, 2)}.`),
        err(least + cushion, `Added ₹ ${cushion} instead of ${cushion}%.`, 'The margin is a percentage.'),
        err(least * (1 - cushion / 100), 'Took the margin off.', 'The share must stand higher than needed, and not lower.'),
        err((call / k) * (1 + cushion / 100), 'Divided the call price by the conversion price.', `Divide by ${plain(ratio)} shares.`),
      ], 2),
    };
  },
  check(q) {
    const [face, k, call] = [/face value of ₹ ([\d,]+\d)/, /price of ₹ ([\d,]+\d)/, /call them at ₹ ([\d,]+\d)/].map((x) => grab(q, x)) as [number, number, number];
    return ((call / face) * k * (100 + (percents(q)[0] as number))) / 100;
  },
});

const whenCalled = computedTextTemplate({
  id: 'V22.what-a-holder-does-when-the-bond-is-called',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const ratio = rng.pick([4, 5, 8, 10, 20, 25]);
    const call = FACE + rng.pick([20, 30, 40, 50, 60, 80]);
    const share = Math.round((call / ratio) * (rng.pick([84, 90, 94, 108, 113, 119, 126]) / 100));
    const worth = ratio * share;
    const c = rng.int(5, 9);
    const sold = Math.round((Math.max(worth, call) * 0.985) / 5) * 5;
    if (Math.abs(worth - call) < 20 || sold >= Math.max(worth, call) || sold === worth || sold === call) return null;
    const convert = worth > call;
    const [take, keep] = [`Change the bond into shares worth ${rupees(worth)}`, `Take the call price of ${rupees(call)} in cash`];
    return {
      text: `${pickBuyer(rng)} holds a convertible bond with a face value of ${rupees(FACE)} and a coupon rate of ${c}%. The company calls all such bonds at ${rupees(call)}. Until the call date, a bond may still be changed into ${ratio} shares, which cost ${rupees(share)} each now. A dealer offers ${rupees(sold)} for the bond. The coupon due has been paid. What is best on the last day, if prices stay as they are?`,
      conventions: ['Ignore tax and costs. The shares can be sold at once at their price.'],
      hints: ['Interest ends on the call date, so keeping the bond is no longer a choice.'],
      working: [
        { title: 'As shares', text: `${ratio} × ${rupees(share)} = ${rupees(worth)}` },
        { title: 'Other ways', text: `Call price ${rupees(call)}, dealer ${rupees(sold)}` },
      ],
      explanation: convert
        ? `The shares are worth ${rupees(worth - call)} more than the cash. This is a forced conversion: by calling, the company makes holders change who would rather have waited.`
        : `The shares are worth ${rupees(call - worth)} less than the call price. The company has to pay in cash, so a call at this share price does not force anybody to convert.`,
      correct: convert ? take : keep,
      errors: [
        err(convert ? keep : take, convert ? 'Took the cash although the shares are worth more.' : 'Changed the bond although the cash is worth more.', `Compare ${rupees(worth)} with ${rupees(call)}.`, true),
        err(`Sell to the dealer for ${rupees(sold)}`, 'Took the first offer.', `${convert ? 'The shares would bring' : 'The company pays'} ${rupees(Math.max(worth, call))}.`),
        err(`Keep the bond and its coupon of ${rupees(c * 10)} a year`, 'Went on as if there were no call.', 'After the call date the bond earns nothing more.'),
      ],
    };
  },
  check(q) {
    const [call, ratio, share] = [/such bonds at ₹ ([\d,]+\d)/, /into (\d+) shares/, /cost ₹ ([\d,]+\d|\d) each/].map((x) => grab(q, x)) as [number, number, number];
    return ratio * share > call ? `Change the bond into shares worth ${rupees(ratio * share)}` : `Take the call price of ${rupees(call)} in cash`;
  },
});

const against = figureTemplate({
  id: 'V22.convertible-against-shares-after-a-fall',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const ratio = rng.pick([5, 8, 10, 20]);
    const share = Math.round((rng.int(90, 112) * 10) / ratio);
    const price = Math.round((ratio * share * rng.int(108, 122)) / 1000) * 10;
    const count = rng.int(4, 20) * 10;
    const fall = rng.pick([30, 35, 40, 45, 50]);
    const straight = Math.round((price * rng.int(70, 84)) / 100);
    const money = count * price;
    const later = (share * (100 - fall)) / 100;
    if (Math.abs(later * 100 - Math.round(later * 100)) > 1e-9 || ratio * later > straight - 30) return null;
    const lossShares = (money * fall) / 100;
    const lossBond = count * (price - straight);
    const answer = lossShares - lossBond;
    if (answer < money * 0.04) return null;
    return {
      text: `${pickBuyer(rng)} has ${rupees(money)}. The money buys either ${count} convertible bonds at ${rupees(price)} each, or shares of the same company at ${rupees(share)} each. A bond can be changed into ${ratio} shares. As a plain bond it is worth ${rupees(straight)}, and this does not change. Then the share falls by ${fall}%, and a convertible sells at the larger of its two worths. How much **less** would have been lost with the bonds than with the shares?`,
      conventions: ['Parts of a share can be bought. Leave out coupons and dividends.'],
      hints: ['What are the shares of one bond worth after the fall? Does the plain bond hold the price up?'],
      working: [
        { title: 'Loss with shares', text: `${rupees(money)} × ${fall}% = ${rupees(near(lossShares))}` },
        { title: 'One bond after the fall', text: `As shares ${ratio} × ${paise(later)} = ${paise(ratio * later)}, as a plain bond ${rupees(straight)}. The larger one counts` },
        { title: 'Loss with bonds', text: `${count} × (${rupees(price)} − ${rupees(straight)}) = ${rupees(lossBond)}` },
        { title: 'Difference', text: `${rupees(near(lossShares))} − ${rupees(lossBond)} = ${rupees(near(answer))}` },
      ],
      explanation: `The plain bond stops the fall. The price for this shelter is the premium: had the shares gone up, the same money would have gained more with shares than with bonds.`,
      answer,
      errors: keyed(rng, [
        err(Math.abs(lossShares - count * (price - ratio * later)), 'Valued the bond by its shares after the fall.', `As a plain bond it is still worth ${rupees(straight)}.`),
        err(lossBond, 'Gave the loss with the bonds.', 'Compare it with the loss with the shares.'),
        err(lossShares, 'Took the bonds to lose nothing.', `They fall from ${rupees(price)} to ${rupees(straight)}.`),
        err(Math.abs((count * ratio * share * fall) / 100 - lossBond), `Compared with ${plain(count * ratio)} shares.`, `The same money buys more shares than the bonds stand for, as the bonds carry a premium.`),
        err(Math.abs(lossShares - count * (FACE - straight)), 'Measured the loss of a bond from its face value.', `${rupees(price)} were paid for it.`),
      ], 3),
    };
  },
  check(q) {
    const [money, count, share, ratio, straight] = [/has ₹ ([\d,]+\d)\./, /either (\d+) convertible/, /company at ₹ ([\d,]+\d)/, /into (\d+) shares/, /it is worth ₹ ([\d,]+\d)/].map((x) => grab(q, x)) as [number, number, number, number, number];
    const left = 1 - (percents(q)[0] as number) / 100;
    return near(count * Math.max(straight, ratio * share * left) - money * left);
  },
});

// ---------------------------------------------------------------- c8

const warrantPremium = figureTemplate({
  id: 'V22.premium-of-a-warrant',
  conceptId: 'c8',
  difficulty: 'easy',
  format: RUPEES,
  build(rng) {
    const each = rng.pick([1, 2, 2, 4, 5]);
    const k = rng.int(8, 40) * 10;
    const share = Math.round(k * (rng.int(108, 145) / 100));
    const least = warrantFloor(share, k, each);
    const price = roundTo(least * (rng.int(115, 160) / 100), 0);
    const answer = price - least;
    if (answer < 4) return null;
    return {
      text: `A warrant of ${pickIssuer(rng)} costs ${rupees(price)}. It gives the right to buy ${each === 1 ? 'one new share' : `${each} new shares`} at ${rupees(k)}${each === 1 ? '' : ' each'} within the next three years. The share stands at ${rupees(share)}. How much of the price of the warrant is paid only for the chance that the share goes on rising?`,
      conventions: ['Ignore dividends and costs.'],
      hints: ['What would the warrant bring if it were used today?'],
      working: [
        { title: 'If used today', text: `${each === 1 ? '' : `${each} × `}(${rupees(share)} − ${rupees(k)}) = ${rupees(least)}` },
        { title: 'Premium', text: `${rupees(price)} − ${rupees(least)} = ${rupees(answer)}` },
      ],
      explanation: 'What a warrant brings if used at once is its least worth, or intrinsic value. The rest is a premium for the time that is left. It melts away until the last day.',
      answer,
      errors: keyed(rng, [
        err(least, 'Gave the worth of the warrant if used today.', 'The premium is what the price holds beyond that.'),
        err(Math.abs(price - (share - k)), 'Reckoned with one share only.', `One warrant brings ${each} shares.`),
        err(price, 'Took the whole price for the premium.', `${rupees(least)} could be had by using the warrant today.`),
        err(price / each + k - share, 'Gave the premium for one share.', `The question asks for one warrant, which stands for ${each} shares.`),
        err(Math.abs(share - price), 'Compared the warrant with the share.', `The holder still has to pay ${rupees(k)} for a share.`),
      ], 2),
    };
  },
  check(q) {
    const each = /buy one new/.test(q.prompt.text) ? 1 : grab(q, /buy (\d+) new/);
    return grab(q, /costs ₹ ([\d,]+\d|\d)\./) - each * (grab(q, /stands at ₹ ([\d,]+\d)/) - grab(q, /new shares? at ₹ ([\d,]+\d)/));
  },
});

const gearing = figureTemplate({
  id: 'V22.return-on-warrants-at-the-end',
  conceptId: 'c8',
  difficulty: 'medium',
  format: PERCENT,
  build(rng) {
    const k = rng.int(8, 40) * 10;
    const share = Math.round(k * (rng.int(92, 112) / 100));
    const price = Math.round(Math.max(0, share - k) + k * (rng.int(12, 24) / 100));
    const rise = rng.pick([30, 40, 50, 60]);
    const later = (share * (100 + rise)) / 100;
    const end = later - k;
    const answer = (end / price - 1) * 100;
    if (Math.abs(later - Math.round(later)) > 1e-9 || answer < rise * 0.35 || Math.abs(answer - rise) < 4) return null;
    return {
      text: `A share costs ${rupees(share)}. A warrant on one such share costs ${rupees(price)} and lets its holder buy the share at ${rupees(k)}. On the last day of the warrant, the share stands ${rise}% higher than now. Which return has the warrant brought, in per cent of its price?`,
      conventions: ['Leave out dividends, costs and the time between. The figure is for the whole time, and not for one year.'],
      hints: ['What is the warrant worth on its last day?'],
      working: [
        { title: 'Share at the end', text: `${rupees(share)} × ${dec(1 + rise / 100, 2)} = ${rupees(later)}` },
        { title: 'Warrant at the end', text: `${rupees(later)} − ${rupees(k)} = ${rupees(end)}` },
        { title: 'Return', text: `${rupees(end)} ÷ ${rupees(price)} − 1 = ${p2(answer)}` },
      ],
      explanation: `The share brings ${rise}%, the warrant ${answer > rise ? 'far more, since little money moves with a whole share. This is called gearing' : 'less, since a part of its price was a premium that is gone on the last day'}. Had the share ended at ${rupees(k)} or lower, the whole price of the warrant would have been lost.`,
      answer,
      errors: keyed(rng, [
        err((end / price) * 100, 'Forgot to take off the price of the warrant.', `Of the ${rupees(end)}, ${rupees(price)} only pay back what was spent.`),
        err(rise, 'Gave the return on the share.', 'The warrant costs much less than the share, and has a price of its own at the end.'),
        err(((later - share) / price) * 100, 'Took the rise of the share for the gain on the warrant.', `The warrant is worth ${rupees(end)} at the end, and cost ${rupees(price)}.`),
        err(((end - price) / share) * 100, 'Related the gain to the price of the share.', `Only ${rupees(price)} were invested.`),
        err(((end - price) / k) * 100, 'Related the gain to the price at which the share is bought.', `Only ${rupees(price)} were invested.`),
      ], 3),
    };
  },
  check(q) {
    const [s, w, k] = [/share costs ₹ ([\d,]+\d)/, /costs ₹ ([\d,]+\d|\d) and lets/, /share at ₹ ([\d,]+\d)/].map((x) => grab(q, x)) as [number, number, number];
    return ((s * (100 + (percents(q)[0] as number))) / 100 - k - w) / w * 100;
  },
});

const diluted = figureTemplate({
  id: 'V22.share-price-after-all-warrants-are-used',
  conceptId: 'c8',
  difficulty: 'complex',
  format: PAISE,
  build(rng) {
    const n = rng.int(4, 20) * 1_00_000;
    const extra = (n * rng.pick([10, 15, 20, 25, 30, 40, 50])) / 100;
    const k = rng.int(8, 40) * 10;
    const share = Math.round(k * (rng.int(120, 170) / 100));
    const after = priceAfterWarrants(n, share, extra, k);
    const answer = after - k;
    return {
      text: `${pickIssuer(rng)} has ${plain(n)} shares, which stand at ${rupees(share)}. It gave its lenders ${plain(extra)} warrants, each for one new share at ${rupees(k)}, and all of them are used now. The share price has not yet taken this into account. What does each warrant really bring its holder, once the new shares are out?`,
      conventions: ['The worth of all shares rises by just the money that the company receives. Ignore costs.'],
      hints: ['How much are all shares worth after the money has come in, and how many shares are there?'],
      working: [
        { title: 'Worth of all shares', text: `${plain(n)} × ${rupees(share)} + ${plain(extra)} × ${rupees(k)} = ${rupees(n * share + extra * k)}` },
        { title: 'New price of a share', text: `${rupees(n * share + extra * k)} ÷ ${plain(n + extra)} = ${paise(after)}` },
        { title: 'For a warrant', text: `${paise(after)} − ${rupees(k)} = ${paise(answer)}` },
      ],
      explanation: `The new shares are sold below the market price. So the price falls for all, from ${rupees(share)} to ${paise(after)}. The old owners lose what the holders of the warrants gain. An option between two traders has no such effect, as no new share is made.`,
      answer,
      errors: keyed(rng, [
        err(share - k, 'Left out the effect of the new shares.', `They come in at ${rupees(k)} and pull the price down to ${paise(after)}.`),
        err(after, 'Gave the new price of a share.', `The holder has paid ${rupees(k)} for it.`),
        err(share - after, 'Gave the loss of an old share.', 'The gain of a warrant is the new price less the sum paid.'),
        err(Math.abs((n * share) / (n + extra) - k), 'Forgot the money that the company receives.', `${plain(extra)} × ${rupees(k)} come in.`),
        err(((share - k) * extra) / (n + extra), 'Took the part of the warrants in all shares for the part of the old ones.', `A warrant brings ${plain(n)} ÷ ${plain(n + extra)} of the plain difference.`),
      ], 3),
    };
  },
  check(q) {
    const [n, s, m, k] = [/has ([\d,]+) shares/, /stand at ₹ ([\d,]+\d)/, /lenders ([\d,]+) warrants/, /share at ₹ ([\d,]+\d)/].map((x) => grab(q, x)) as [number, number, number, number];
    return ((s - k) * n) / (n + m);
  },
});

export const convertTemplates: Template[] = [premiumEach, floorPrice, downside, payback, forcing, whenCalled, against, warrantPremium, gearing, diluted].map((t) => twoMarks(t as Template));
