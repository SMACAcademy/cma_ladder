/** U16 templates, second part: payables and borrowings (c5), provisions and contingent liabilities (c6), share capital, reserves and dividend (c7). */
import type { McqQuestion } from '@/content/types';
import { RUPEES, money, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, factTemplate, figureTemplate, item, scene, sceneTemplate, statementsTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';

const K = 1_000;
const LAKH = 1_00_000;

// ---------------------------------------------------------------- c5

const owed = classifyTemplate({
  id: 'U16.which-assertion-for-debts-owed',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    complete: { label: 'Completeness: no liability is left out', means: 'Completeness asks whether something that is owed is missing in the books.' },
    real: { label: 'Existence and obligation: the client really owes it', means: 'Existence and obligation ask whether a recorded debt is a real debt of the client.' },
    value: { label: 'Valuation: the amount is right', means: 'Valuation asks whether interest, exchange rates and discounts were worked out properly.' },
    show: { label: 'Presentation: the heading and the notes are right', means: 'Presentation asks about current and non-current parts, securities and other disclosures.' },
  },
  ask: 'Which assertion about payables and borrowings does this test mainly serve?',
  hints: ['With liabilities the main danger is that something is missing. But not every test looks for this.'],
  items: [
    item('The auditor goes through payments of April and May and asks to which month each belongs.', 'complete', 'value', 'A payment in April for goods of March shows a debt that the books may leave out.'),
    item('The auditor compares goods received notes that have no invoice yet with the list of accrued purchases.', 'complete', 'real', 'The goods were received, so something is owed.'),
    item('The auditor writes to a main supplier whose balance in the books is unusually low.', 'complete', 'show', 'A low balance may mean that invoices are missing.'),
    item('The auditor reads the minutes of the board for loans that are not in the books.', 'complete', 'value', 'The minutes show what the board has approved.'),
    item('The auditor asks why a creditor has not claimed ₹ 12 lakh for four years.', 'real', 'complete', 'A debt that nobody claims may be invented, or may have lapsed.'),
    item('The auditor compares a recorded loan with the agreement that the client has signed.', 'real', 'show', 'The agreement proves that the client has taken the loan.'),
    item('The auditor picks entries in the creditors’ ledger and looks for the order, the goods note and the invoice.', 'real', 'complete', 'The test runs from the books to the papers.'),
    item('The auditor recalculates the interest due on a loan from the last payment to 31 March.', 'value', 'show', 'The amount of accrued interest is tested.'),
    item('The auditor restates a loan in dollars at the rate of 31 March.', 'value', 'complete', 'The closing rate decides the amount in rupees.'),
    item('The auditor checks that instalments due within twelve months are shown under current liabilities.', 'show', 'value', 'The total is unchanged. The heading is tested.'),
    item('The auditor checks that dues to micro and small enterprises are stated separately.', 'show', 'complete', 'Schedule III asks for this note.'),
    item('The auditor checks that the notes name the assets given as security for a loan.', 'show', 'real', 'Readers must know which assets are tied.'),
  ],
});

const YES = ['Paid on 6 April: power used in March', 'Paid on 12 April: goods received and counted on 28 March', 'Paid on 9 April: wages for the last week of March', 'Paid on 15 April: repairs finished on 20 March', 'Paid on 18 April: legal fees for work done in February'] as const;
const NOPE = ['Paid on 5 April: rent for April', 'Paid on 20 April: goods received on 4 April', 'Paid on 10 April: insurance from 10 April', 'Paid on 11 April: deposit for a new office from May'] as const;
const DONE = 'Paid on 8 April: goods of March, included in creditors on 31 March';
const missing = figureTemplate({
  id: 'U16.liabilities-left-out',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const [y1, y2, y3] = rng.shuffle(YES).slice(0, 3) as [string, string, string];
    const n1 = rng.pick(NOPE);
    const [a, b, c, x, z] = [rng.int(15, 90) * K, rng.int(12, 80) * K, rng.int(8, 60) * K, rng.int(20, 95) * K, rng.int(30, 140) * K];
    const answer = a + b + c;
    if (new Set([a, b, c, x, z]).size < 5) return null;
    const errors = [err(answer + z, 'Counted a debt that was already in the books.', 'It is among the creditors of 31 March and must not be added twice.', true), ...rng.shuffle([err(answer + x, `Included “${n1}”.`, 'This cost belongs to the new year.'), err(answer - c, `Left out “${y3}”.`, 'What was received or used by 31 March is owed on that day.'), err(answer + x + z, 'Added all payments of April.', 'Each payment has to be traced to the time to which it belongs.'), err(a, 'Counted only one of the payments.', 'Three of them are for goods or services received by 31 March.')]).slice(0, 2)];
    if (new Set([answer, ...errors.map((e) => Number(e.value))]).size < 4) return null;
    return {
      text: `To find liabilities that are not in the books, the auditor of ${rng.pick(COMPANIES)} Ltd. looks at payments made after 31 March 2026. None of these amounts was recorded on 31 March, unless the table says so. By how much are the liabilities too low?`,
      tables: [money(rng.shuffle([[y1, a], [y2, b], [y3, c], [n1, x], [DONE, z]] as [string, number][]), ['Payment', '₹'])],
      hints: ['Ask for each payment: were the goods or services received by 31 March?'],
      working: [
        { title: 'Owed on 31 March and not recorded', text: `${rupees(a)} + ${rupees(b)} + ${rupees(c)} = ${rupees(answer)}.` },
        { title: 'Not to be added', text: `${rupees(x)} belongs to the new year, and ${rupees(z)} is already among the creditors.` },
      ],
      explanation: `Liabilities are too low by ${rupees(answer)}.`,
      answer,
      errors,
    };
  },
  check: (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + (YES.some((y) => y === r[0]) ? val(q, r[0] as string) : 0), 0),
});

const LOAN = 'Balance of the loan on 31 March 2026';
const RATE = 'Rate of interest a year';
const PART = 'Instalment at the end of each quarter';
const current = figureTemplate({
  id: 'U16.current-part-of-a-loan',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const part = rng.int(2, 12) * LAKH;
    const left = rng.int(6, 14);
    const loan = part * left;
    const rate = rng.pick([8, 9, 10, 12]);
    const months = rng.pick([1, 2]);
    const interest = (loan * rate * months) / 1200;
    const answer = 4 * part + interest;
    if (!Number.isInteger(interest)) return null;
    const errors = [
      err(4 * part, 'Left out the interest that is owed.', `Interest for ${months === 1 ? 'one month' : 'two months'} has accrued and is payable soon.`, true),
      ...rng.shuffle([err(part + interest, 'Counted one instalment only.', 'All instalments of the next twelve months are current: four quarters.'), err(loan + interest, 'Took the whole loan for current.', 'Instalments after 31 March 2027 are non-current.'), err(loan - 4 * part, 'Gave the non-current part.', 'It is what remains after the four instalments of the next year.')]).slice(0, 2),
    ];
    if (new Set([answer, ...errors.map((e) => Number(e.value))]).size < 4) return null;
    return {
      text: `${rng.pick(COMPANIES)} Ltd. has shown a bank loan as non-current in full. The auditor corrects this. How much of the loan and its interest belongs under current liabilities on 31 March 2026?`,
      tables: [{ caption: 'From the letter of the bank', head: ['Point', 'Detail'], rows: [[LOAN, rupees(loan)], [PART, `${rupees(part)}, next on 30 June 2026`], [RATE, `${rate}%`], ['Interest paid up to', months === 1 ? '28 February 2026' : '31 January 2026']] }],
      conventions: ['Work out interest by months on the balance of 31 March. It is due on 30 April.'],
      hints: ['How many instalments fall due by 31 March 2027?', 'For which months is interest still owed?'],
      working: [
        { title: 'Instalments of the next twelve months', text: `4 × ${rupees(part)} = ${rupees(4 * part)}.` },
        { title: 'Interest owed', text: `${rupees(loan)} × ${rate}% × ${months}/12 = ${rupees(interest)}.` },
        { title: 'Current liabilities', text: `${rupees(4 * part)} + ${rupees(interest)} = ${rupees(answer)}.` },
      ],
      explanation: `${rupees(answer)} is current. The rest of the loan, ${rupees(loan - 4 * part)}, stays non-current.`,
      answer,
      errors,
    };
  },
  check(q: McqQuestion) {
    const rows = q.prompt.tables?.[0]?.rows ?? [];
    const part = Number(((rows[1]?.[1] as string).split(', next')[0] as string).replace(/\D/g, ''));
    return 4 * part + (val(q, LOAN) * val(q, RATE) * ((rows[3]?.[1] as string).includes('February') ? 1 : 2)) / 1200;
  },
});

// ---------------------------------------------------------------- c6

const provide = classifyTemplate({
  id: 'U16.provide-or-disclose',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: {
    provide: { label: 'Make a provision', means: 'A provision needs a present obligation from the past, a probable payment and a reliable estimate.' },
    disclose: { label: 'Disclose a contingent liability', means: 'A contingent liability is disclosed if a payment is possible but not probable, or if it cannot be measured.' },
    nothing: { label: 'Neither provide nor disclose', means: 'Nothing is recorded or disclosed if there is no obligation, or if a payment is only remotely possible.' },
    paid: { label: 'Record an ordinary liability', means: 'An ordinary liability is a debt whose amount and date are practically certain.' },
  },
  ask: 'How should the auditor expect this to be treated on 31 March under AS 29?',
  hints: ['Is there an obligation from the past? How likely is a payment? Can it be measured?'],
  items: [
    item('Goods were sold with a one-year guarantee. Experience shows that repairs will cost about 2% of sales.', 'provide', 'disclose', 'The sales are past, repairs are probable, and experience gives an estimate.'),
    item('A worker was hurt in February. The lawyer expects that the company will have to pay about ₹ 8 lakh.', 'provide', 'disclose', 'The accident has happened, a payment is probable, and it can be estimated.'),
    item('The law obliges a mine to restore the land it has damaged. The cost was estimated by engineers.', 'provide', 'nothing', 'The damage is done, and the duty follows from it.'),
    item('A customer claims ₹ 20 lakh. The lawyer thinks that the company will probably win, but a loss is possible.', 'disclose', 'provide', 'A payment is possible, but not probable.'),
    item('The company guaranteed a loan of its subsidiary, which so far pays punctually.', 'disclose', 'provide', 'A payment is possible, but not probable.'),
    item('A tax demand of ₹ 35 lakh is under appeal. Counsel thinks that the appeal will probably succeed.', 'disclose', 'paid', 'The outcome is open, and a payment is not probable.'),
    item('The board plans to repair the roof next year. No contract has been signed.', 'nothing', 'provide', 'A plan is no obligation. The company can still change its mind.'),
    item('Losses are expected from trading in the next year.', 'nothing', 'provide', 'Future losses come from no obligation of the past.'),
    item('A passer-by claims ₹ 5 crore for a loud noise. The lawyer calls the claim hopeless.', 'nothing', 'disclose', 'A payment is only remotely possible.'),
    item('Goods were received on 25 March. The invoice of ₹ 3 lakh is payable on 25 April.', 'paid', 'provide', 'Amount and date are known.'),
    item('Salaries for March are paid on 5 April.', 'paid', 'provide', 'The work has been done, and the amount is known.'),
  ],
});

const CLAIMS: Fact[] = [
  fact('A provision is made if a payment is probable and can be estimated reliably.', 'A provision is made if a payment is possible, however unlikely.', 'AS 29 also asks for a present obligation that comes from the past.'),
  fact('A contingent liability is disclosed in the notes and does not reduce the profit.', 'A contingent liability is deducted from the profit in full.', 'A payment is possible but not probable, or it cannot be measured.'),
  fact('The auditor asks the client’s lawyer about pending cases.', 'The auditor asks the client’s opponent about pending cases.', 'SA 501 names a letter to the lawyer, whose answer goes to the auditor directly.'),
  fact('Legal fees in the books can point to cases that the management has not mentioned.', 'Legal fees in the books show that all cases have been closed.', 'Who pays a lawyer has a legal matter, and the auditor asks which.'),
  fact('A provision may be used only for the purpose for which it was made.', 'A provision may be used for any expense that comes up.', 'Otherwise expenses would never reach the statement of profit and loss.'),
  fact('A provision that is not needed any more is written back to income.', 'A provision that is not needed any more is kept for poor years.', 'Hidden cushions let a company smooth its profit.'),
  fact('A contingent asset is not recorded in the accounts.', 'A contingent asset is recorded as income of the year.', 'The gain may never come. It is recorded when it is virtually certain.'),
  fact('A court judgement of April on a case of last year may show what was owed on 31 March.', 'A court judgement of April on a case of last year has no effect on 31 March.', 'It gives evidence of conditions that existed on the balance sheet date, so the provision is adjusted.'),
];
const claims = statementsTemplate({ id: 'U16.statements-on-provisions', conceptId: 'c6', difficulty: 'complex', about: 'provisions and contingent liabilities', facts: CLAIMS, hints: ['Obligation, probability, estimate: test the three in turn.'] });

// ---------------------------------------------------------------- c7

const EQUITY: Fact[] = [
  fact('The auditor compares the issued capital with the authorised capital in the memorandum.', 'The auditor compares the issued capital with the turnover of the year.', 'A company may not issue more than its authorised capital.'),
  fact('Shares may not be issued at a discount, except as sweat equity or under a debt scheme named in section 53.', 'Shares may be issued at a discount whenever the board so decides.', 'Section 53 makes such an issue void.'),
  fact('Securities premium may be used only for the purposes that section 52 names.', 'Securities premium may be used to pay a dividend.', 'Among these purposes are fully paid bonus shares and the writing off of issue expenses.'),
  fact('Bonus shares may not be issued out of a reserve from the revaluation of assets.', 'Bonus shares may be issued out of a reserve from the revaluation of assets.', 'Section 63 allows free reserves, securities premium and capital redemption reserve.'),
  fact('Money received for a share issue is traced to the bank and to the return of allotment.', 'Money received for a share issue is traced to the sales ledger.', 'The bank shows the receipt, and the return shows who got the shares.'),
  fact('A dividend is paid out of profits after depreciation, as section 123 asks.', 'A dividend is paid out of profits before depreciation, as section 123 asks.', 'Losses and depreciation of earlier years that were not provided have to be set off too.'),
  fact('The amount of a declared dividend goes to a separate bank account within five days.', 'The amount of a declared dividend goes to a separate bank account within five years.', 'Section 123(4) asks for a scheduled bank and a separate account.'),
  fact('Dividend that is unpaid after thirty days goes to the unpaid dividend account within the next seven days.', 'Dividend that is unpaid after thirty days goes back to the profit of the company.', 'Section 124 asks for a special account. After seven years the money goes to the Investor Education and Protection Fund.'),
  fact('The auditor traces each movement in reserves to a resolution, a calculation or a rule of law.', 'The auditor accepts movements in reserves, as they are internal entries.', 'A transfer can hide a loss or a payment that is not allowed.'),
];
const equity = factTemplate({ id: 'U16.true-of-equity', conceptId: 'c7', difficulty: 'easy', about: 'the audit of share capital, reserves and dividend', facts: EQUITY, hints: ['Capital protects those to whom the company owes money. The Act guards it.'] });
const equityStatements = statementsTemplate({ id: 'U16.statements-on-equity', conceptId: 'c7', difficulty: 'complex', about: 'share capital, reserves and dividend', facts: EQUITY, hints: ['Look for the section of the Act behind each statement.'] });

const SHARES: Scene[] = [
  scene('A company credited a premium of ₹ 30 lakh on new shares to the statement of profit and loss. What does the auditor say?', 'It belongs to the securities premium account', 'The premium is paid by members for their shares. It is not earned, and section 52 limits its use.', ['It is income, as the company may keep the money', 'Took money from owners for income.', 'Nothing was sold but shares.'], ['It is a liability, as members can ask for it back', 'Took it for a loan.', 'Members have no claim to a repayment.'], ['It is added to the face value of the shares', 'Mixed capital and premium.', 'Share capital holds the face value only.']),
  scene('Shares of ₹ 10 were forfeited after ₹ 6 had been paid on each. The company reissues them as fully paid for ₹ 3. What is wrong?', 'Only ₹ 9 in all was received for a share of ₹ 10', 'The amount paid earlier and the reissue price must together reach the paid-up value. Otherwise the share is issued at a discount.', ['Nothing, as any reissue price is allowed', 'Overlooked section 53.', 'The limit is the amount that was forfeited: ₹ 6.'], ['The reissue, as forfeited shares have to be cancelled', 'Forbade a reissue.', 'The board may sell forfeited shares again.'], ['The first payment, as ₹ 6 has to be repaid', 'Took it for a loan.', 'The amount paid is lost to the member.']),
  scene('A company issued bonus shares. The resolution names “revaluation reserve” as the source. What follows for the auditor?', 'The issue breaks section 63 and has to be reported', 'A revaluation is a gain on paper. The Act does not let it become capital in this way.', ['The issue is in order, as no cash was paid', 'Looked at cash only.', 'The source matters, since capital must be real.'], ['The issue is in order, if a registered valuer was used', 'Took a good valuation for a good source.', 'The source stays forbidden.'], ['The issue is a dividend, on which tax has to be paid', 'Changed its nature.', 'It is a bonus issue from a wrong source.']),
  scene('Preference shares were redeemed out of profits. In the books, only the bank and the preference share capital are touched. What is missing?', 'A transfer to a reserve that stays', 'Section 55 asks for a transfer of the nominal value to the capital redemption reserve, so that capital is not reduced. Lenders rely on it.', ['A transfer to the general reserve', 'Chose a reserve that can be paid out.', 'The point is to keep the amount in the company.'], ['An entry in the sales account', 'Took a redemption for a sale.', 'Nothing was sold.'], ['A provision for doubtful debts', 'Moved to another area.', 'No debtor is concerned.']),
  scene('The loss of a branch by fire, ₹ 25 lakh, was charged straight to general reserve. The profit shows nothing of it. What does the auditor say?', 'The loss has to pass through the statement of profit and loss', 'A direct charge to reserves makes the profit look better than it was. Under AS 5 all items of the year enter the profit or loss, unless a standard says otherwise.', ['It is right, as reserves are kept for such cases', 'Took reserves for a place to hide losses.', 'Readers would not see the loss in the result.'], ['It is right, if the loss happened only once', 'Made an exception.', 'An unusual loss is disclosed separately, but in the profit.'], ['It has to be shown as an asset until the branch is rebuilt', 'Turned a loss into an asset.', 'What was burnt brings no benefit.']),
  scene('A new issue of shares is in the books with ₹ 1 crore. The bank account shows no receipt. The directors say that machines were given for the shares. What does the auditor want to see?', 'The contract and a valuation of the machines', 'Shares may be issued for assets. The papers have to show that the assets are real and worth the amount.', ['Nothing, as shares can be issued without any payment', 'Gave shares away.', 'Something of equal value must come in.'], ['A cheque of ₹ 1 crore, as only money is allowed', 'Forbade an issue for assets.', 'It is allowed, with a valuation.'], ['A letter of the new members that they are satisfied', 'Asked those who gain.', 'Value has to be proved independently.']),
  scene('A company with a loss this year pays a dividend out of free reserves of earlier years. What does the auditor test?', 'The conditions of the rules on dividend out of reserves', 'The rate, the amount drawn and the reserves that remain are limited by the Declaration and Payment of Dividend Rules.', ['Nothing, as reserves belong to the members', 'Overlooked the rules.', 'The limits protect those to whom the company owes money.'], ['Whether each of the members has asked for a dividend', 'Invented a condition.', 'The members declare it in general meeting.'], ['Whether the loss can be entered in the next year', 'Moved the loss.', 'It has to be set off first.']),
  scene('How does the auditor test that a change in share capital was properly approved?', 'With the articles, the minutes and the filed forms', 'The articles give the power, the minutes the decision, and the forms the public record.', ['With the share price before and after the change', 'Took the market for an approval.', 'The price shows no decision.'], ['With the balance of the bank on the day of the change', 'Tested the money only.', 'Approval is a legal matter.'], ['With the opinion of the largest of the shareholders', 'Asked one of many.', 'A resolution is needed.']),
  scene('Members have not paid calls of ₹ 5 lakh on their shares. The company shows the amount among trade receivables. What is right?', 'It is taken off the called-up capital, with a note', 'The members owe it on their shares and not for goods. Schedule III asks for the calls unpaid, and those of directors and officers separately.', ['It stays there, as the members owe the money', 'Took every claim for a trade debt.', 'Nothing was sold to them.'], ['It is an expense, as the calls are late', 'Took a delay for a loss.', 'The shares can be forfeited and issued again.'], ['It is added to the securities premium', 'Mixed two amounts from members.', 'A premium is what is paid above face value.']),
  scene('A company has a paid-up capital of ₹ 4 crore and free reserves of ₹ 6 crore. By a special resolution it buys back its own shares for ₹ 3 crore. What does the auditor find?', 'The limit of 25%, here ₹ 2.50 crore, is crossed', 'Section 68 allows at most 25% of paid-up capital and free reserves together: 25% of ₹ 10 crore.', ['The buy-back is in order, as it is below the free reserves', 'Used the wrong limit.', 'The limit is a quarter of capital and free reserves.'], ['The buy-back is void, as a company may never buy its shares', 'Overlooked section 68.', 'It is allowed within limits.'], ['The limit of 10%, here ₹ 1 crore, is crossed', 'Used the limit for a decision of the board.', 'With a special resolution it is 25%.']),
  scene('In December a company received ₹ 40 lakh for shares in a private placement. On 31 March no shares have been allotted, and nothing has been paid back. What does the auditor say?', 'The money is owed back with interest, and is a liability', 'Section 42 gives 60 days for the allotment and 15 more for the refund. After that interest at 12% runs.', ['The money is share capital, as it was paid for shares', 'Took an application for an allotment.', 'Without an allotment there is no share.'], ['The money is a reserve, as no share was issued', 'Took it for a gain.', 'It still belongs to those who paid it.'], ['The money is income, as the applicants waited too long', 'Punished the applicants.', 'The delay is the company’s own.']),
  scene('A company revalued its land and credited a surplus of ₹ 80 lakh. It now wants to pay a dividend out of it. What does the auditor say?', 'This surplus is no profit from which a dividend may be paid', 'Section 123 keeps out gains that have not been realised. No money has come in from the land.', ['This is allowed, as the surplus belongs to the members', 'Took a value for a profit.', 'It becomes available only when the land is sold.'], ['This is allowed, if a registered valuer has signed', 'Took a good value for a good source.', 'The valuer proves the amount and not that it was earned.'], ['This is allowed, but only for preference shares', 'Invented an exception.', 'Both kinds of dividend need real profits.']),
];
const shares = sceneTemplate({ id: 'U16.capital-and-reserves-cases', conceptId: 'c7', difficulty: 'medium', scenes: SHARES, hints: ['Which section of the Act protects the capital here?'] });

export const liabilityTemplates = asTwoMarks(owed, missing, current, provide, claims, equity, equityStatements, shares);
