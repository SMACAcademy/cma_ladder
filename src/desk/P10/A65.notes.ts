/** A65.d3: Share Capital and securities premium in the notes to accounts and the Balance Sheet. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { balanceSheetExtract, given, money, note, pickCompany, sharesInText } from './company.kit';
import { agrees, clean, figure, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A65');
const COST = { equity: 'Commission on the equity shares issued', start: 'Preliminary expenses', debt: 'Discount on debentures issued' } as const;
const WIDE = 'The company is outside the class bound by section 52(3), so the uses in section 52(2) are open to it.';
const NARROW = 'The company belongs to the class bound by the narrower uses in section 52(3).';

function build(rng: Rng): DeskSheet | null {
  const premium = rng.int(2, 5);
  const cashShares = 5000 * rng.int(8, 24);
  const authorised = 100_000 * Math.ceil((cashShares + 60_000) / 100_000);
  const vendorShares = 1000 * rng.int(8, 30);
  const asset = vendorShares * (10 + premium);
  const call = rng.int(2, 3);
  const late = 100 * rng.int(8, 30);
  const lost = 100 * rng.int(5, 20);
  const wide = rng.bool();
  const costs = { equity: 1000 * rng.int(12, 40), start: 1000 * rng.int(8, 25), debt: 1000 * rng.int(9, 30) };
  const issued = cashShares + vendorShares;
  const kept = issued - lost;
  const called = kept * 10;
  const unpaid = late * call;
  const gone = lost * (10 - call);
  const capital = called - unpaid + gone;
  const gross = issued * premium;
  const charged = wide ? costs.equity + costs.start + costs.debt : costs.equity;
  const net = gross - charged;
  if (!clean(net, capital) || new Set(Object.values(costs)).size < 3) return null;
  const company = pickCompany(rng);
  return {
    prompt: {
      text: `${company} was formed on 1 April 2026 with an authorised capital of ${num(authorised)} equity shares of ${inr(10)} each. During the year it\n- issued ${num(cashShares)} equity shares for cash at a premium of ${inr(premium)}. All was payable by instalments, the last of which was a call of ${inr(call)} a share\n- bought a workshop for ${inr(asset)} and paid for it in fully paid equity shares, also at a premium of ${inr(premium)}.\n\nAll the shares issued for cash were taken up, and the premium on them was received in full. On ${num(lost)} equity shares the last call was not paid, and they were forfeited. They have not been reissued. On another ${num(late)} equity shares the last call is still unpaid on 31 March 2027. The company wishes to charge as many of the costs shown as the law allows to Securities Premium, and none of them has been written off so far.\n\nPrepare the notes on Share Capital and on securities premium, and the lines of the Balance Sheet on 31 March 2027 to which they belong.`,
      tables: [given([[COST.equity, costs.equity], [COST.start, costs.start], [COST.debt, costs.debt]], ['Cost of the year', '₹'])],
    },
    conventions: [wide ? WIDE : NARROW, 'The company has no other reserves. Leave out the profit or loss of the year.'],
    checkpoints: [
      money('vendor', 'Share capital issued for the workshop, at face value', vendorShares * 10, 'First find the number of shares: the price of the workshop divided by the issue price.'),
      money('called', 'Called-up capital on shares not forfeited', called, 'All shares issued, for cash and for the workshop, less those forfeited.', (own) => cashShares * 10 + (own.vendor ?? 0) - lost * 10),
      money('capital', 'Share Capital in the Balance Sheet', capital, 'Deduct calls unpaid, and add the money received on the forfeited shares.', (own) => (own.called ?? 0) - unpaid + gone),
      money('gross', 'Premium received on all shares', gross, 'The shares given for the workshop carry a premium as well.', (own) => cashShares * premium + ((own.vendor ?? 0) / 10) * premium),
      money('net', 'Securities premium in the Balance Sheet', net, 'Deduct only the costs that this company may charge to it.', (own) => (own.gross ?? 0) - charged),
    ],
    answer: [
      {
        text: `**Working.** Shares for the workshop: ${num(asset)} ÷ ${10 + premium} = ${num(vendorShares)} shares, with ${inr(vendorShares * 10)} of capital and ${inr(vendorShares * premium)} of premium. Shares issued: ${num(cashShares)} + ${num(vendorShares)} = ${num(issued)}. Shares still held: ${num(issued)} − ${num(lost)} = ${num(kept)}.`,
      },
      {
        text: '**Notes to accounts**',
        tables: [
          note(1, 'Share Capital', [
            ['Authorised', null],
            [`${num(authorised)} equity shares of ₹ 10 each`, authorised * 10],
            ['Issued', null],
            [`${num(issued)} equity shares of ₹ 10 each`, issued * 10],
            ['Subscribed, called up and paid up', null],
            [`${num(kept)} equity shares of ₹ 10 each, fully called`, called],
            ['Less: Calls unpaid', -unpaid],
            [`Add: Forfeited Shares (${num(lost)} × ${10 - call})`, gone],
            ['**Total**', capital],
          ]),
          note(2, 'Reserves and Surplus: securities premium', [
            [`Received on ${num(issued)} shares at ${inr(premium)}`, gross],
            [`Less: ${COST.equity}`, -costs.equity],
            ...(wide ? ([[`Less: ${COST.start}`, -costs.start], [`Less: ${COST.debt}`, -costs.debt]] as const) : []),
            ['**Total**', net],
          ]),
          balanceSheetExtract('Balance Sheet on 31 March 2027 (extract)', [
            ['Equity and Liabilities', null, null],
            ['Share Capital', 1, capital],
            ['Reserves and Surplus: securities premium', 2, net],
          ]),
        ],
      },
      {
        text: `Note 1 also states that ${num(vendorShares)} equity shares were allotted as fully paid for the workshop, not for cash. ${wide ? 'All three costs are among the uses in section 52(2).' : `Preliminary expenses and the discount on debentures are not among the uses in section 52(3), so ${inr(costs.start + costs.debt)} stays out of the premium.`}`,
      },
    ],
    guide: [
      step(1, `${num(vendorShares)} shares for the workshop, found from the issue price`),
      step(1, 'Authorised, issued and subscribed capital shown apart, with numbers of shares'),
      step(0.5, `Forfeited shares taken out: ${inr(called)} called up on the rest`),
      step(0.5, `Calls unpaid of ${inr(unpaid)} deducted`),
      step(1, `Forfeited Shares of ${inr(gone)} added`),
      step(1, `Premium of ${inr(gross)}, with the shares for the workshop included`),
      step(1, wide ? 'All three costs charged to the premium' : 'Only the commission on equity shares charged to the premium'),
      step(0.5, 'Statement that some shares were issued for a price other than cash'),
      step(0.5, `Balance Sheet lines: Share Capital ${inr(capital)} and securities premium ${inr(net)}`),
    ],
    watch: [
      'The money kept on forfeited shares is part of Share Capital in the note until they are reissued. It is not a reserve.',
      'The premium received on the forfeited shares stays in the premium.',
      wide ? 'Section 52(2) names all three costs. Check which list applies before you strike one out.' : 'Section 52(3) allows only the costs of an issue of equity shares.',
    ],
  };
}

export const notesUnit = unitOf(3, 'Share Capital in the notes to accounts', 'Notes on Share Capital and securities premium, and the Balance Sheet lines', {
  build,
  verify(s) {
    const text = s.prompt.text;
    const n = (re: RegExp) => Number((re.exec(text)?.[1] ?? 'NaN').replace(/,/g, ''));
    const [, cash = NaN, lost = NaN, late = NaN] = sharesInText(s);
    const premium = n(/for cash at a premium of ₹ (\d+)/);
    const call = n(/a call of ₹ (\d+)/);
    const vendor = n(/workshop for ₹ ([\d,]+)/) / (10 + premium);
    const costs = Object.values(COST).map((l) => figure(s, l));
    const allowed = s.conventions[0] === WIDE ? costs.reduce((a, b) => a + b, 0) : (costs[0] as number);
    const gross = (cash + vendor) * premium;
    return agrees(s, {
      vendor: vendor * 10,
      called: (cash + vendor - lost) * 10,
      capital: (cash + vendor) * 10 - lost * call - late * call,
      gross,
      net: gross - allowed,
    });
  },
});
