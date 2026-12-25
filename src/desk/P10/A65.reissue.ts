/** A65.d2: a whole question from the applications to the reissue: pro-rata allotment, two holders who do not pay, forfeiture, and reissue of a part. */
import { forfeitureEntry, reissueEntry, sharesAppliedFor, splitApplicationMoney } from '@/engine/accounting/shareCapital';
import type { Rng } from '@/generators/rng';
import { wholeQuestion } from '../desk';
import type { DeskSheet } from '../types';
import { inText, journal, money, pickCompany, pickTwoPeople, sharesInText } from './company.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A65');

function build(rng: Rng): DeskSheet | null {
  const [p, q] = rng.pick([[3, 2], [5, 4], [6, 5], [4, 3]] as const);
  const shares = 1000 * q * rng.int(5, 20);
  const kept = (shares / q) * p;
  const refused = 1000 * rng.int(4, 15);
  const all = kept + refused;
  const [application, b, premium] = [rng.int(2, 3), rng.int(2, 3), rng.int(1, 4)];
  const allotment = b + premium;
  const call = 10 - application - b;
  const u = splitApplicationMoney({ applied: kept, allotted: shares }, { application, allotment, calls: [call] }, false);
  const n1 = q * 20 * rng.int(4, 12);
  const n2 = 100 * rng.int(3, 9);
  const applied = sharesAppliedFor(n1, { applied: kept, allotted: shares });
  const paid1 = applied * application;
  const late1 = n1 * allotment - (applied - n1) * application;
  // Reissue: all the shares of the first holder and a part of the second's.
  const more = 50 * rng.int(2, n2 / 50 - 1);
  const again = n1 + more;
  const price = rng.int(7, 9);
  const paid2 = n2 * (application + b);
  const f1 = forfeitureEntry({ shares: n1, calledUp: 10, capitalReceived: paid1, premiumNotReceived: n1 * premium });
  const f2 = forfeitureEntry({ shares: n2, calledUp: 10, capitalReceived: paid2, premiumNotReceived: 0 });
  const forfeited = f1.forfeited + f2.forfeited;
  const discount = (10 - price) * again;
  const carried = paid1 + more * (application + b);
  const reserve = carried - discount;
  const left = (n2 - more) * (application + b);
  if (u.refund > 0 || n1 === n2 || !clean(late1, reserve, left) || 10 - price >= paid1 / n1) return null;
  const e = reissueEntry({ shares: again, price, paidUp: 10, forfeitedPerShare: carried / again });
  const cashAllot = u.allotmentLeft - late1;
  const [arrears1, arrears2] = [n1 * call, n2 * call];
  const callCash = shares * call - arrears1 - arrears2;
  if (!clean(cashAllot, callCash) || Math.abs(e.capitalReserve - reserve) > 1e-6) return null;
  const company = pickCompany(rng);
  const [x, y] = pickTwoPeople(rng);
  const arrears = late1 + arrears1 + arrears2;
  return {
    prompt: {
      text: `${company} offered ${num(shares)} equity shares of ${inr(10)} each at a premium of ${inr(premium)}. ${inr(application)} a share was payable on application, ${inr(allotment)} on allotment with the premium, and ${inr(call)} on the first and final call.\n\nApplications came in for ${num(all)} shares. The Board refused applications for ${num(refused)} shares, returned the money, and allotted the issue pro rata to the other applicants.\n\n${x}, who was allotted ${num(n1)} shares, paid nothing after the application. ${y}, who was allotted ${num(n2)} shares, had applied in the same group and paid the allotment money but not the call. All other money was received. After due notice the shares of both were forfeited. Later ${num(again)} shares, among them all that had been ${x}’s, were reissued as fully paid at ${inr(price)} each.\n\nPass the journal entries from the applications to the transfer to Capital Reserve, bank entries included.`,
    },
    conventions: ['Excess application money is kept for allotment. It counts as share capital, not as premium.', 'Money due but unpaid is held in a Calls in Arrears Account, both for allotment and for the call.'],
    checkpoints: [
      money('excess', 'Excess application money kept for allotment', u.excess, 'Leave out the applications that were refused.'),
      money('late', `Allotment money unpaid by ${x}`, late1, `Allotment money on ${x}’s shares, less the excess application money on the same shares.`),
      money('cash', 'Cash received on allotment', cashAllot, 'Allotment money on all shares, less the excess, less what is unpaid.', (own) => shares * allotment - (own.excess ?? 0) - (own.late ?? 0)),
      money('forfeited', 'Credited to Forfeited Shares for both holders', forfeited, `All the money that came from ${x}, and the capital that came from ${y}.`, (own) => n1 * (application + allotment) - (own.late ?? 0) + paid2),
      money('reserve', 'Transferred to Capital Reserve', reserve, 'Only for the shares reissued, and after the discount on them.', (own) => (own.forfeited ?? 0) - left - discount),
      money('left', 'Left in Forfeited Shares', left, `The money received on those shares of ${y} that are not reissued.`, (own) => (own.forfeited ?? 0) - discount - (own.reserve ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Working**',
          `Application money kept: ${num(kept)} × ${inr(application)} = ${inr(kept * application)}. On the shares allotted: ${num(shares)} × ${inr(application)} = ${inr(u.onApplication)}. Excess: ${inr(u.excess)}.`,
          `${x} had applied for ${num(n1)} × ${p} ÷ ${q} = ${num(applied)} shares and paid ${inr(paid1)}. Allotment money unpaid: ${num(n1)} × ${allotment} − ${num(applied - n1)} × ${application} = ${inr(late1)}.`,
          `Cash on allotment: ${num(u.allotmentDue)} − ${num(u.excess)} − ${num(late1)} = ${inr(cashAllot)}.`,
          `${y} paid ${inr(application + b)} a share of capital: ${num(n2)} × ${inr(application + b)} = ${inr(paid2)}. The premium that ${y} paid stays in Securities Premium.`,
          `Reissued: ${num(n1)} shares of ${x} and ${num(more)} shares of ${y}. Forfeited on them: ${num(paid1)} + ${num(more)} × ${application + b} = ${inr(carried)}. Less discount: ${num(again)} × ${inr(10 - price)} = ${inr(discount)}. Capital Reserve: ${inr(reserve)}.`,
          `Left in Forfeited Shares: ${num(n2 - more)} × ${inr(application + b)} = ${inr(left)}.`,
        ].join('\n'),
      },
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${company}`, [
            { dr: [['Bank', all * application]], cr: [['Share Application', all * application]], being: `application money on ${num(all)} shares received` },
            { dr: [['Share Application', all * application]], cr: [['Equity Share Capital', u.onApplication], ['Share Allotment', u.excess], ['Bank', refused * application]], being: 'application money taken to capital and to allotment, and refused applicants paid back' },
            { dr: [['Share Allotment', u.allotmentDue]], cr: [['Equity Share Capital', shares * b], ['Securities Premium', shares * premium]], being: `allotment money due on ${num(shares)} shares` },
            { dr: [['Bank', cashAllot], ['Calls in Arrears', late1]], cr: [['Share Allotment', u.allotmentLeft]], being: `allotment money received, but for ${x}’s` },
            { dr: [['Share First and Final Call', shares * call]], cr: [['Equity Share Capital', shares * call]], being: `call due on ${num(shares)} shares` },
            { dr: [['Bank', callCash], ['Calls in Arrears', arrears1 + arrears2]], cr: [['Share First and Final Call', shares * call]], being: `call received, but for ${num(n1 + n2)} shares` },
            { dr: [['Equity Share Capital', f1.capital], ['Securities Premium', f1.premium]], cr: [['Calls in Arrears', f1.unpaid], ['Forfeited Shares', f1.forfeited]], being: `${x}’s ${num(n1)} shares forfeited, premium not received` },
            { dr: [['Equity Share Capital', f2.capital]], cr: [['Calls in Arrears', f2.unpaid], ['Forfeited Shares', f2.forfeited]], being: `${y}’s ${num(n2)} shares forfeited, premium received before` },
            { dr: [['Bank', again * price], ['Forfeited Shares', discount]], cr: [['Equity Share Capital', again * 10]], being: `${num(again)} shares reissued at ${inr(price)}, fully paid` },
            { dr: [['Forfeited Shares', reserve]], cr: [['Capital Reserve', reserve]], being: 'profit on the shares reissued transferred' },
          ]),
        ],
      },
      { text: `**Check.** Calls in Arrears was debited with ${num(late1)} + ${num(arrears1 + arrears2)} = ${inr(arrears)} and credited with ${num(f1.unpaid)} + ${num(f2.unpaid)}, so it is closed. Forfeited Shares: ${num(forfeited)} − ${num(discount)} − ${num(reserve)} = ${inr(left)}.` },
    ],
    guide: [
      step(1, `Application entries, with ${inr(u.excess)} kept for allotment and ${inr(refused * application)} paid back`),
      step(0.5, `Allotment entry with a premium of ${inr(shares * premium)}`),
      step(1, `Allotment money unpaid by ${x}: ${inr(late1)}, after the excess on these shares`),
      step(0.5, `Cash of ${inr(cashAllot)} received on allotment`),
      step(0.5, `Call entry and its receipt, with arrears of ${inr(arrears1 + arrears2)}`),
      step(1, `${x}’s forfeiture: capital and premium debited, ${inr(paid1)} credited to Forfeited Shares`),
      step(0.5, `${y}’s forfeiture: premium left alone, ${inr(paid2)} credited to Forfeited Shares`),
      step(0.5, `Reissue entry with a discount of ${inr(discount)}`),
      step(1, `Capital Reserve of ${inr(reserve)}, worked on the shares reissued only`),
      step(0.5, 'Narration under each entry, and debits equal to credits'),
    ],
    watch: [
      'The refused applications have no place in the pro-rata ratio.',
      `The premium is cancelled for ${x}, who never paid it, but not for ${y}, who did.`,
      'The two holders brought in different sums a share. Do not use an average when it is known whose shares are reissued.',
      'The balance for shares not reissued stays in Forfeited Shares.',
    ],
  };
}

export const reissueUnit = wholeQuestion(
  unitOf(2, 'From the applications to the reissue', 'All journal entries: pro-rata allotment, forfeiture of two holdings and reissue of a part', {
    build,
    verify(s) {
      const [shares = NaN, all = NaN, refused = NaN, n1 = NaN, n2 = NaN, again = NaN] = sharesInText(s);
      const [face = NaN, premium = NaN, app = NaN, allot = NaN, , price = NaN] = inText(s);
      const excess = (all - refused - shares) * app;
      const paid1 = ((n1 * (all - refused)) / shares) * app;
      const late = n1 * (app + allot) - paid1;
      const each = app + allot - premium;
      const left = (n1 + n2 - again) * each;
      const forfeited = paid1 + n2 * each;
      return agrees(s, { excess, late, cash: shares * allot - excess - late, forfeited, reserve: forfeited - left - again * (face - price), left });
    },
  }),
);
