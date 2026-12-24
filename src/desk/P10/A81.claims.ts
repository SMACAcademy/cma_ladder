/** A81.d2: claims from the register to the ledger: opening and closing claims outstanding, reinsurance, and the transfer to the Revenue Account. */
import type { Rng } from '@/generators/rng';
import { pickInsurer } from '@/generators/A/A81.shared';
import type { DeskSheet } from '../types';
import { inText, journal, money } from './company.kit';
import { account, agrees, clean, inr, num, step, unitsFor } from './kit';

const unitOf = unitsFor('A81');

function build(rng: Rng): DeskSheet | null {
  const t = (a: number, b: number) => 1000 * rng.int(a, b);
  const [old, now, open, refused] = [t(30, 120), t(300, 900), t(40, 160), t(5, 25)];
  const [fee, share] = [500 * rng.int(8, 40), rng.pick([10, 15, 20, 25])];
  // Claims open at the start were provided at `old`; they were settled for a little more or less.
  const settled = old + 500 * rng.pick([-8, -6, -4, 4, 6, 8, 10]);
  const recovered = (now * share) / 100;
  const paid = settled + now;
  const incurred = paid + fee + open - old - recovered;
  if (!clean(recovered, incurred) || settled <= 0) return null;
  const name = pickInsurer(rng);
  return {
    prompt: {
      text: `On 1 April 2025 ${name} had claims outstanding of ${inr(old)} from marine business. They were settled during the year for ${inr(settled)}. Claims of ${inr(now)} were reported and paid in 2025-26, and reinsurers have agreed to bear ${share}% of these. Surveyors’ fees of ${inr(fee)} were paid. On 31 March 2026 claims of ${inr(open)} have been reported but not paid, and of these ${inr(refused)} have not been accepted yet. No reinsurer bears any part of them.\n\nPass the journal entries for the year, and prepare Claims Account and Claims Outstanding Account.`,
    },
    conventions: ['The opening balance of claims outstanding is transferred back to Claims Account on 1 April 2025. Reinsurers have not paid yet. Fees and claims were paid by bank.'],
    checkpoints: [
      money('paid', 'Claims paid in the year, without fees', paid, 'Old and new claims together.'),
      money('rec', 'Due from reinsurers', recovered, 'Their share of the claims reported and paid in this year.'),
      money('close', 'Claims outstanding on 31 March 2026', open, 'Does it matter whether the insurer has accepted a claim yet?'),
      money('incurred', 'Claims incurred, transferred to the Marine Revenue Account', incurred, 'What Claims Account needs to close.', (own) => (own.paid ?? 0) + fee + (own.close ?? 0) - (own.rec ?? 0) - old),
      money('total', 'Total of Claims Account', paid + fee + open, 'The debit side: payments, fees and what is still open.', (own) => (own.paid ?? 0) + fee + (own.close ?? 0)),
    ],
    answer: [
      {
        text: '**Journal**',
        tables: [
          journal(`Journal of ${name}`, [
            { on: '1 April 2025', dr: [['Claims Outstanding', old]], cr: [['Claims', old]], being: 'claims charged last year transferred back' },
            { on: 'During the year', dr: [['Claims', paid]], cr: [['Bank', paid]], being: `claims paid: ${num(settled)} old and ${num(now)} new` },
            { on: 'During the year', dr: [['Claims', fee]], cr: [['Bank', fee]], being: 'surveyors’ fees for claims paid' },
            { on: '31 March 2026', dr: [['Due from Reinsurers', recovered]], cr: [['Claims', recovered]], being: `${share}% of ${num(now)} to be borne by reinsurers` },
            { on: '31 March 2026', dr: [['Claims', open]], cr: [['Claims Outstanding', open]], being: 'claims reported and not paid provided for' },
            { on: '31 March 2026', dr: [['Marine Revenue', incurred]], cr: [['Claims', incurred]], being: 'claims incurred transferred' },
          ]),
        ],
      },
      {
        text: '**Ledger**',
        tables: [
          account('Claims Account', ['₹'], [['To Bank, claims', paid], ['To Bank, surveyors’ fees', fee], ['To Claims Outstanding', open]], [['By Claims Outstanding', old], ['By Due from Reinsurers', recovered], ['By Marine Revenue', incurred]]),
          account('Claims Outstanding Account', ['₹'], [['To Claims', old], ['To Balance c/d', open]], [['By Balance b/d', old], ['By Claims', open]]),
        ],
      },
      { text: `The ${inr(refused)} that have not been accepted are a part of the ${inr(open)}, as the insurer will probably have to pay them. The old claims were settled for ${inr(Math.abs(settled - old))} ${settled > old ? 'more' : 'less'} than was provided. This difference is borne by the current year.` },
    ],
    guide: [
      step(1, `Opening claims of ${inr(old)} transferred back`),
      step(1, `Claims of ${inr(paid)} paid, old and new`),
      step(0.5, `Fees of ${inr(fee)} charged to Claims Account`),
      step(1, `Share of reinsurers of ${inr(recovered)}`),
      step(1, `Closing claims of ${inr(open)}, with those not yet accepted`),
      step(0.5, 'Transfer to the Marine Revenue Account'),
      step(1, `Claims Account with claims incurred of ${inr(incurred)}`),
      step(1, 'Claims Outstanding Account with its closing balance'),
    ],
    watch: ['Without the transfer on 1 April the old claims would be charged twice.', 'The share of the reinsurers is worked on the claims named in the question, not on all payments.', 'A claim that has only been reported is still provided for.'],
  };
}

export const claimsUnit = unitOf(2, 'Claims in the journal and the ledger', 'Journal entries, Claims Account and Claims Outstanding Account', {
  build,
  verify(s) {
    const [old, settled, now, fee, open] = inText(s) as [number, number, number, number, number];
    const share = Number(/bear (\d+)%/.exec(s.prompt.text)?.[1]);
    const rec = (now * share) / 100;
    return agrees(s, { paid: settled + now, rec, close: open, incurred: now - rec + fee + open + (settled - old), total: settled + now + fee + open });
  },
});
