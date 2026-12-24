/** A72.d3: one underwriter of a part of the issue who also takes shares firm: liability, journal of the whole issue, and the premium left. */
import type { Rng } from '@/generators/rng';
import { COMMISSION_CAP, partLiability, underwritingCommission } from '@/engine/accounting/underwriting';
import type { DeskSheet } from '../types';
import { simple } from '../P06/A55.kit';
import { COMPANY_FIRST, grab, journal, money, pickCompany, pickUnderwriters, shares } from './A72.kit';
import { agrees, clean, inr, num, step, unitsFor } from './kit';

function build(rng: Rng): DeskSheet | null {
  const issue = rng.step(1_00_000, 3_00_000, 20_000);
  const part = rng.pick([50, 60, 70, 75]);
  const gross = (issue * part) / 100;
  const marked = 1000 * Math.round((gross * (0.55 + 0.3 * rng.next())) / 1000);
  const own = issue - gross;
  const unmarked = 1000 * Math.round((own * (0.5 + 0.35 * rng.next())) / 1000);
  const received = marked + unmarked;
  const firm = rng.step(2000, 8000, 1000);
  const contract = partLiability({ issue, gross, marked, received });
  const total = contract + firm;
  const left = issue - received - total;
  const [face, premium] = rng.pick([[10, 5], [10, 10], [10, 15]] as const);
  const price = face + premium;
  const r = rng.pick([2, 3, 4, COMMISSION_CAP.shares]);
  const fee = underwritingCommission(gross, price, r);
  const cash = total * price - fee;
  const issued = received + total;
  const kept = issued * premium - fee;
  if (!clean(contract, left, cash, kept, fee) || contract !== gross - marked || contract === firm) return null;
  const [who, u] = [pickCompany(rng), pickUnderwriters(rng, 1)[0]!];
  return {
    prompt: {
      text: `${who} offered ${num(issue)} equity shares of ${inr(face)} each at a premium of ${inr(premium)}, payable in full on application. ${u} underwrote ${part}% of the issue for a commission of ${r}% of the issue price, and agreed to take ${num(firm)} more shares firm. The public applied for ${num(received)} shares, and ${num(marked)} of these applications bore the stamp of ${u}. All of them were accepted.\n\nFind how many shares ${u} takes up and how many remain unissued. Give the journal entries for the whole issue, and prepare the account of ${u}. What balance remains in Securities Premium?`,
    },
    conventions: [
      COMPANY_FIRST,
      'The shares taken firm are not included in the applications of the public. They do not reduce the liability under the contract, and no commission is paid on them.',
      'The commission is set off, and is then written off against Securities Premium.',
    ],
    checkpoints: [
      shares('contract', `Liability of ${u} under the contract`, contract, 'Its own shortfall, unless fewer shares than that are left.'),
      shares('total', `Shares taken up by ${u} in all`, total, 'The two promises are separate here.', (o) => (o.contract ?? 0) + firm),
      shares('left', 'Shares that remain unissued', left, 'Shares offered, less those of the public and of the underwriter.', (o) => issue - received - (o.total ?? 0)),
      money('fee', 'Underwriting commission', fee, 'Shares underwritten under the contract, at the issue price.'),
      money('cash', `Cheque received from ${u}`, cash, 'Price of all shares it takes up, less its commission.', (o) => (o.total ?? 0) * price - (o.fee ?? 0)),
      money('kept', 'Balance of Securities Premium', kept, 'Premium on every share issued, less the commission.', (o) => (received + (o.total ?? 0)) * premium - (o.fee ?? 0)),
    ],
    answer: [
      {
        text: [
          '**Shares taken up**',
          `1. Underwritten: ${num(issue)} × ${part}% = ${num(gross)}. Own shortfall: ${num(gross)} − ${num(marked)} = ${num(contract)}.`,
          `2. Not subscribed: ${num(issue)} − ${num(received)} = ${num(issue - received)}. The lower number is the liability under the contract: ${num(contract)} shares.`,
          `3. With the firm shares: ${num(contract)} + ${num(firm)} = ${num(total)} shares.`,
          `4. Unissued: ${num(issue)} − ${num(received)} − ${num(total)} = ${num(left)} shares, all in the part that was not underwritten.`,
          `5. Commission: ${num(gross)} × ${inr(price)} × ${r}% = ${inr(fee)}.`,
        ].join('\n'),
      },
      {
        text: '**Entries**',
        tables: [
          journal(`Journal of ${who}`, [
            { dr: [['Bank', received * price]], cr: [['Equity Share Application', received * price]], being: `money received on applications for ${num(received)} shares` },
            { dr: [['Equity Share Application', received * price]], cr: [['Equity Share Capital', received * face], ['Securities Premium', received * premium]], being: 'shares allotted to the public' },
            { dr: [[u, total * price]], cr: [['Equity Share Capital', total * face], ['Securities Premium', total * premium]], being: `${num(total)} shares allotted to the underwriter` },
            { dr: [['Underwriting Commission', fee]], cr: [[u, fee]], being: `commission of ${r}% on the shares underwritten` },
            { dr: [['Bank', cash]], cr: [[u, cash]], being: 'balance received from the underwriter' },
            { dr: [['Securities Premium', fee]], cr: [['Underwriting Commission', fee]], being: 'commission written off' },
          ]),
        ],
      },
      {
        text: '**Ledger**',
        tables: [simple(`${u} Account`, [['To Equity Share Capital A/c', total * face], ['To Securities Premium A/c', total * premium]], [['By Underwriting Commission A/c', fee], ['By Bank A/c', cash]])],
      },
      { text: `Securities Premium: ${num(issued)} shares × ${inr(premium)} = ${inr(issued * premium)}, less commission of ${inr(fee)} = **${inr(kept)}**.` },
    ],
    guide: [
      step(1, `Liability under the contract of ${num(contract)} shares, tested against the shares left`),
      step(1, `Firm shares added: ${num(total)} shares taken up`),
      step(0.5, `${num(left)} shares unissued, in the company’s own part`),
      step(1, 'Entries for the public: money received, then capital and premium credited'),
      step(1, 'Entry for the shares taken by the underwriter, with the premium'),
      step(1, `Commission of ${inr(fee)} on the shares underwritten under the contract`),
      step(1, `Underwriter’s account settled by a cheque of ${inr(cash)}`),
      step(0.5, `Commission written off, which leaves ${inr(kept)} in Securities Premium`),
    ],
    watch: [
      'Shares left in the company’s own part are nobody’s liability. They stay unissued.',
      'Read whether firm shares count towards the liability. Here they come on top.',
      'Work the commission on the shares underwritten, not on those taken up.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const [issue, face, premium, part, rate, firm, received, marked] = [
    /offered ([\d,]+)/, /shares of ₹ ([\d,]+)/, /premium of ₹ ([\d,]+)/, /underwrote (\d+)%/, /commission of (\d+)%/, /take ([\d,]+) more/, /applied for ([\d,]+)/, /and ([\d,]+) of these/,
  ].map((re) => grab(s, re)) as [number, number, number, number, number, number, number, number];
  const mine = (issue * part) / 100;
  const contract = Math.min(mine - marked, issue - received);
  const fee = (mine * (face + premium) * rate) / 100;
  const taken = contract + firm;
  return agrees(s, { contract, total: taken, left: issue - received - taken, fee, cash: taken * (face + premium) - fee, kept: (received + taken) * premium - fee });
}

export const partUnit = unitsFor('A72')(3, 'A part underwritten, with shares taken firm', 'Shares taken up, the journal of the issue and the underwriter’s account', { build, verify });
