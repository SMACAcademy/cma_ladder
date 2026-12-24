/** A50.d3: theory. Yearly duties of an LLP, two contrasts, and a claim to be answered. Law as in force in December 2026. */
import { buildTheory, verifyTheory, type TheoryBank } from './A42.points';
import { unitsFor } from './kit';

const BANK: TheoryBank = {
  first: {
    ask: 'Explain three duties of a limited liability partnership (LLP) that concern its books and accounts.',
    heading: 'Duties on books and accounts',
    points: [
      { short: 'keeping proper books', point: '**Keeping proper books.** They follow the double entry system, on cash or on accrual basis. They are kept at the registered office and preserved for eight years.', guide: 'double entry books at the registered office, preserved for eight years' },
      { short: 'preparing the Statement of Account and Solvency', point: '**Preparing the Statement of Account and Solvency.** It is ready within six months from the end of the financial year. The designated partners sign it and declare that the LLP can pay its debts.', guide: 'Statement of Account and Solvency within six months, signed by the designated partners' },
      { short: 'filing Form 8', point: '**Filing Form 8.** The statement goes to the Registrar within thirty days after six months of the new financial year have passed. For a year that ends on 31 March the last day is 30 October.', guide: 'Form 8 filed within thirty days after the six months' },
      { short: 'filing the annual return', point: '**Filing the annual return.** It is made in Form 11, within sixty days from the end of the financial year, which means by 30 May.', guide: 'annual return in Form 11 within sixty days' },
      { short: 'having the accounts audited', point: '**Having the accounts audited.** An audit by a chartered accountant in practice is compulsory if turnover is above ₹ 40 lakh and contribution above ₹ 25 lakh. Within both limits the partners may do without it. If only one is exceeded, the rule is read in two ways, and an audit is the safe course.', guide: 'audit above the limits for turnover and contribution' },
    ],
  },
  contrasts: [
    {
      ask: 'a limited liability partnership and an ordinary firm',
      points: [
        { point: '**Legal position.** The LLP is a body corporate, separate from its partners, and goes on when they change. A firm is the partners themselves, bound by their contract.', guide: 'body corporate against a contract between partners' },
        { point: '**Liability.** A partner of an LLP risks the contribution. In a firm every partner is liable for all debts, jointly with the others and also alone.', guide: 'liability up to the contribution against unlimited liability' },
      ],
      watch: 'An LLP has an Act of its own, of 2008. The Partnership Act of 1932 does not apply to it.',
    },
    {
      ask: 'Form 8 and Form 11 of an LLP',
      points: [
        { point: '**Content.** Form 8 holds the Statement of Account and Solvency, with assets, liabilities, income and expenditure. Form 11 is the annual return on the partners and their contributions.', guide: 'accounts and solvency against facts on partners and contributions' },
        { point: '**Last day.** Form 11 is due within sixty days from the end of the financial year. Form 8 is due within thirty days after six months have passed.', guide: 'sixty days against six months and thirty days' },
      ],
      watch: 'For a year to 31 March the two dates are 30 May for Form 11 and 30 October for Form 8.',
    },
    {
      ask: 'the contribution account and the current account of a partner in an LLP',
      points: [
        { point: '**What is entered.** The contribution account holds what the partner has brought in. Interest, remuneration, share of profit and drawings are entered in the current account.', guide: 'contributions against interest, pay, profit and drawings' },
        { point: '**How it moves.** The contribution stays the same until the partners agree on a change. The current account moves during the year and may show a debit balance.', guide: 'fixed amount against a balance that moves and may be a debit' },
      ],
      watch: 'Both accounts belong to the partners’ funds in the balance sheet.',
    },
  ],
  claims: [
    {
      say: 'I have contributed twice as much as you. So I receive two thirds of the profit of our LLP, although we have agreed nothing.',
      points: [
        { point: '**The rule.** Without an agreement the First Schedule to the LLP Act applies. All partners share profits and losses equally, whatever they have contributed.', guide: 'First Schedule: equal shares without an agreement' },
        { point: '**What can be done.** The partners can agree on another ratio, or on interest on contributions, for the time to come. The Schedule gives no interest by itself.', guide: 'another ratio or interest needs an agreement' },
      ],
    },
    {
      say: 'Our LLP cannot pay its bank loan. Now the bank will take my private house.',
      points: [
        { point: '**Whose debt it is.** The loan is a debt of the LLP. It is met out of the property of the LLP, and to this belongs any contribution that a partner still owes.', guide: 'debt of the LLP, met out of its property and unpaid contributions' },
        { point: '**When private property is at risk.** A partner answers for wrongful acts done personally, and without limit in a case of fraud. A personal guarantee given to the bank would also bind the partner.', guide: 'exceptions: own wrongful act, fraud, personal guarantee' },
      ],
    },
    {
      say: 'I leave the LLP today. You must pay me the contribution that is written in the agreement, and nothing is deducted for the old losses.',
      points: [
        { point: '**The contribution.** If the agreement has no other rule, the former partner receives what was actually contributed. An amount that was promised but not paid does not count.', guide: 'contribution actually made, and not the amount promised' },
        { point: '**The losses.** The partner also has a share in the accumulated profits. The accumulated losses are deducted from them first, as they stand on the day of leaving.', guide: 'share in accumulated profits after accumulated losses' },
      ],
    },
  ],
  watch: 'Name the form and the term together. A date without its form earns little.',
};

export const theoryUnit = unitsFor('A50')(3, 'Theory: duties and rights in an LLP', 'Seven separate points in three parts, with reasons', { build: (rng) => buildTheory(BANK, rng), verify: (s) => verifyTheory(BANK, s) });
