/** A72 word templates: the contract of underwriting, stamps, firm shares, the law of commission, the entries, and cases to judge. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './A72.shared';

const CONTRACT_FACTS: Fact[] = [
  fact('An underwriter promises to take up shares that the public does not apply for.', 'An underwriter promises to sell all the shares to the public.', 'The promise is about what is left: the public decides how much that is.'),
  fact('Underwriting commission is due even if the public applies for every share.', 'Underwriting commission is due only if some shares are left for the underwriter.', 'The commission pays for carrying the risk, and the risk was carried until the issue closed.'),
  fact('An underwriter pays the same price for the shares it must take up as the public pays.', 'An underwriter pays the face value for the shares it must take up, without the premium.', 'Its reward is the commission. The shares are issued on the terms of the offer.'),
  fact('In partial underwriting, the company itself bears the risk on the rest of the issue.', 'In partial underwriting, the underwriter bears the risk on the rest of the issue too.', 'An underwriter answers only for the number of shares it has underwritten.'),
  fact('A sub-underwriter has a contract with the principal underwriter and not with the company.', 'A sub-underwriter has a contract with the company and is paid by it.', 'The principal underwriter stays bound to the company for all it underwrote, and passes on a part of its risk and commission.'),
  fact('Shares taken firm are taken up even if the issue is fully subscribed.', 'Shares taken firm are taken up only if the issue is not fully subscribed.', 'Taking shares firm is a promise to buy a fixed number, whatever the public does.'),
  fact('Debentures can be underwritten as well as shares.', 'Only equity shares can be underwritten, and not debentures.', 'The risk of an issue that is not taken up is the same, and the law sets a limit of commission for both.'),
];
const contract = factTemplate({ id: 'A72.true-about-underwriting', conceptId: 'c1', difficulty: 'easy', about: 'underwriting an issue of shares', facts: CONTRACT_FACTS, hints: ['What exactly has been promised, and to whom?'] });

const terms = matchTemplate({
  id: 'A72.match-term-and-meaning',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each term of underwriting with its meaning.',
  heads: ['Term', 'Meaning'],
  pairs: [
    ['Full underwriting', 'Every share of the issue is covered by a promise'],
    ['Partial underwriting', 'The company answers for a part of the issue itself'],
    ['Joint underwriting', 'Two or more firms share the promise'],
    ['Firm underwriting', 'A fixed number is taken whatever the public does'],
    ['Sub-underwriting', 'An underwriter passes a part of its risk to another firm'],
    ['Over-riding commission', 'Extra pay to an underwriter for arranging others below it'],
    ['Gross liability', 'All shares promised, before any credit for applications'],
    ['Net liability', 'Shares still to be taken up after credit for applications'],
  ],
  hints: ['Ask of each term: how much of the issue, how many firms, or how strong a promise?'],
});

const LAW_FACTS: Fact[] = [
  fact('Commission may be paid only if the articles of the company authorise it.', 'Commission may be paid without a word in the articles if the directors agree.', 'Authority in the articles is the first condition of the Rules.'),
  fact('On shares, the commission may not exceed 5% of the issue price.', 'On shares, the commission may not exceed 5% of the face value.', 'If the articles allow less, that lower rate holds. Either way the rate is measured on the price of issue.'),
  fact('On debentures, the commission may not exceed 2.5% of the issue price.', 'On debentures, the commission may not exceed 5% of the issue price.', 'The limit for debentures is half the limit for shares. A lower rate in the articles binds the company too.'),
  fact('Commission may be paid out of the proceeds of the issue or out of profits.', 'Commission may be paid out of profits only, and never out of the proceeds of the issue.', 'The Rules allow either source, or both together.'),
  fact('No commission may be paid to an underwriter on securities that are not offered to the public.', 'Commission may be paid to an underwriter on securities placed with a few chosen investors.', 'Without an offer to the public there is no risk of a poor response to pay for.'),
  fact('The prospectus names the underwriters and states the rate and amount of their commission.', 'The prospectus may leave out the commission of the underwriters if it is within the limits.', 'Investors should know what the issue costs and who stands behind it. The number of securities underwritten is stated as well.'),
  fact('A copy of the contract for the commission goes to the Registrar with the prospectus.', 'A copy of the contract for the commission goes to the Registrar after the issue has closed.', 'It is delivered at the time when the prospectus is delivered for registration.'),
];
const law = factTemplate({ id: 'A72.true-about-the-law-of-commission', conceptId: 'c6', difficulty: 'easy', about: 'commission for underwriting', facts: LAW_FACTS, hints: ['Think of the articles, the issue price and the public.'] });

const STAMP_FACTS: Fact[] = [
  fact('A marked application bears the stamp of an underwriter.', 'A marked application bears the stamp of the company’s registrar.', 'The stamp shows which underwriter brought in the application.'),
  fact('With one underwriter for the whole issue, stamps make no difference to the liability.', 'With one underwriter for the whole issue, only stamped applications reduce the liability.', 'There is nobody else to whom an application could be credited.'),
  fact('With joint underwriters, a marked application is credited only to the one whose stamp it bears.', 'With joint underwriters, a marked application is credited to all of them in the agreed ratio.', 'Sharing is for applications without a stamp.'),
  fact('With joint underwriters of the whole issue, unmarked applications are credited to all of them.', 'With joint underwriters of the whole issue, unmarked applications are credited to none of them.', 'These applications reduce what is left, so they reduce what the group must take up.'),
  fact('If the issue is fully subscribed, no underwriter has anything to take up under the contract.', 'If the issue is fully subscribed, an underwriter with few marked applications must still take up shares.', 'The excess of the others covers its shortfall, and no share is left.'),
  fact('Where a part of the issue is not underwritten, unmarked applications are usually credited to that part first.', 'Where a part of the issue is not underwritten, unmarked applications are usually credited to the underwriters first.', 'The company is treated like an underwriter of the rest, and it has no stamp of its own.'),
  fact('Unmarked applications are found by deducting all marked ones from the total received.', 'Unmarked applications are found by deducting all marked ones from the size of the issue.', 'Shares of the issue that nobody applied for are not applications.'),
];
const stamps = statementsTemplate({ id: 'A72.statements-on-marked-applications', conceptId: 'c2', difficulty: 'medium', about: 'marked and unmarked applications', facts: STAMP_FACTS, hints: ['To whom could the application be credited?'] });

const FIRM_FACTS: Fact[] = [
  fact('Credit for firm shares given to their taker alone lowers the contract liability of that underwriter only, if nobody has an excess.', 'Credit for firm shares given to their taker alone lowers the contract liability of all underwriters, if nobody has an excess.', 'The firm shares are then treated like applications with that underwriter’s stamp.'),
  fact('Credit for firm shares given to all is shared like the credit for unmarked applications.', 'Credit for firm shares given to all is shared like the credit for marked applications.', 'The firm shares join the pool that is divided in the agreed ratio.'),
  fact('Whoever has the credit for firm shares, the underwriter who promised them takes them up.', 'When the credit for firm shares goes to all underwriters, the shares are divided among them too.', 'The credit and the shares are two things. Only the credit is shared.'),
  fact('The way of crediting firm shares does not change the total taken up by all underwriters of a full issue.', 'The way of crediting firm shares changes the total taken up by all underwriters of a full issue.', 'The group always takes what the public left. Only the division among them changes.'),
  fact('If firm shares count towards the contract liability, the underwriter takes the higher of the two numbers.', 'If firm shares count towards the contract liability, the underwriter takes the sum of the two numbers.', 'The firm shares then serve to meet the liability under the contract as well.'),
  fact('If firm shares do not reduce the contract liability, the underwriter takes both numbers.', 'If firm shares do not reduce the contract liability, the underwriter takes the higher of the two numbers.', 'There are two separate promises, and each is met in full.'),
];
const firm = factTemplate({ id: 'A72.true-about-firm-underwriting', conceptId: 'c5', difficulty: 'medium', about: 'shares that an underwriter takes firm', facts: FIRM_FACTS, hints: ['Keep two things apart: who has the credit, and who takes the shares.'] });

type Entry = 'shares' | 'fee' | 'got' | 'paid';
const entries = classifyTemplate<Entry>({
  id: 'A72.entry-with-the-underwriter',
  conceptId: 'c7',
  difficulty: 'medium',
  cats: {
    shares: { label: 'Debit Underwriter, credit Share Capital and Securities Premium', chosen: 'Chose the entry for shares issued to the underwriter.', means: 'This entry records shares that the underwriter takes up.' },
    fee: { label: 'Debit Underwriting Commission, credit Underwriter', chosen: 'Chose the entry for commission earned.', means: 'This entry records what the company owes for the promise.' },
    got: { label: 'Debit Bank, credit Underwriter', chosen: 'Chose the entry for money received.', means: 'This entry records money that comes in from the underwriter.' },
    paid: { label: 'Debit Underwriter, credit Bank', chosen: 'Chose the entry for money paid.', means: 'This entry records money that goes out to the underwriter.' },
  },
  ask: 'The shares carry a premium. What is the entry in the books of the company?',
  hints: ['Are shares issued, is a service charged, or does money move?'],
  items: [
    item('The public leaves 8,000 shares, and they are allotted to the firm that underwrote the issue.', 'shares', 'got', 'The underwriter becomes a shareholder and owes the full issue price.'),
    item('The board allots to an underwriter the shares that it had agreed to take firm.', 'shares', 'fee', 'Firm shares are issued like all others: capital and premium are credited.'),
    item('An underwriter had promised to take what was left. The number is now known, and the shares are allotted.', 'shares', 'paid', 'No money has moved yet. The price is due from the underwriter.'),
    item('The issue closes, and the firm has earned 3% on the shares it underwrote.', 'fee', 'paid', 'The charge arises now, and is owed until it is settled.'),
    item('The public has applied for every share. The company records what it owes for the promise it had received.', 'fee', 'shares', 'Nothing is taken up, but the risk was carried and must be paid for.'),
    item('The company records the cost of having its issue underwritten.', 'fee', 'got', 'The cost of the service is charged, and the firm becomes a creditor for it.'),
    item('An underwriter owes more for its shares than it has earned, and sends a cheque for the balance.', 'got', 'shares', 'The cheque clears the debit balance of its account.'),
    item('After commission has been set off, a firm pays what is still due on the shares allotted to it.', 'got', 'fee', 'Only the net amount moves, and it closes the account.'),
    item('A firm had nothing to take up, and receives its commission by cheque.', 'paid', 'fee', 'The commission was credited to its account earlier. The payment clears it.'),
    item('An underwriter has earned more than it owes for its few shares, and is sent the balance.', 'paid', 'got', 'Its account has a credit balance, which the payment closes.'),
  ],
});

const TF_FACTS: Fact[] = [
  ...CONTRACT_FACTS.slice(0, 6),
  fact('Two firms that together underwrite a whole issue take up between them exactly what the public leaves, apart from any firm shares.', 'Two firms that together underwrite a whole issue take up between them more than the public leaves if one of them has few marked applications.', 'All shares are covered by a promise, and an excess of one firm is passed to the other.'),
  fact('An underwriter that brings in more marked applications than it underwrote has nothing to take up under the contract.', 'An underwriter that brings in more marked applications than it underwrote takes up the excess.', 'Its promise has been more than met by the public. Shares that it agreed to take firm would still be taken.'),
];
const tf = tfTemplate({ id: 'A72.tf-underwriting', conceptId: 'c1', difficulty: 'easy', facts: TF_FACTS, hints: ['Compare the statement with what an underwriter has promised.'] });

const SCENES: Scene[] = [
  {
    stem: 'Two firms underwrite an issue in the ratio 1:1. The public applies for just as many shares as are offered. One firm has far more marked applications than it underwrote, and the other far fewer. Who takes up shares?',
    correct: 'Neither, and both have earned commission',
    wrong: [
      err('The second firm, for its own shortfall', 'Stopped before the excess was passed on.', 'The excess of the first firm covers the shortfall of the second.', true),
      err('Neither, and only the first has earned commission', 'Tied the commission to marked applications.', 'Commission is for the shares underwritten, and both carried that risk.'),
      err('Both, in equal numbers', 'Forgot that no share is left.', 'Every share offered has been applied for.'),
    ],
    why: 'No share is left, so nobody can be asked to take any. The commission is due for the risk carried.',
  },
  {
    stem: 'A company pays 5% commission on shares issued at ₹ 10 with a premium of ₹ 30. The articles allow up to 5%. The secretary says that the limit is 50 paise a share. What is right?',
    correct: 'The limit is ₹ 2 a share, as it is worked on the issue price',
    wrong: [
      err('The limit is 50 paise a share, as it is worked on the face value', 'Measured the rate on the face value.', 'The Rules speak of the issue price, which is ₹ 40 here.', true),
      err('The limit is ₹ 1.50 a share, as it is worked on the premium', 'Measured the rate on the premium.', 'The price of issue is the face value and the premium together.'),
      err('The limit is ₹ 1 a share, as shares have a limit of 2.5%', 'Used the limit for debentures.', 'For shares the limit is 5% of the issue price.'),
    ],
    why: '5% of ₹ 40 is ₹ 2. The issue price includes the premium.',
  },
  {
    stem: 'Sixty per cent of an issue is underwritten by one firm. Few shares have been applied for, but the firm’s own marked applications exceed the number it underwrote. The company asks the firm to take up the unsold shares. Must it?',
    correct: 'No, its own part has been met by marked applications',
    wrong: [
      err('Yes, it must take all shares that are left', 'Treated a promise for a part as one for the whole.', 'The other 40% was at the company’s own risk.', true),
      err('Yes, it must take 60% of the shares that are left', 'Shared the unsold number by the part underwritten.', 'The liability is measured by the shortfall of its own part, and there is none.'),
      err('No, but it loses its commission for having sold too few', 'Tied the commission to the result of the issue.', 'It earned the commission on the 60% by carrying that risk.'),
    ],
    why: 'The firm answers for the 60% only, and applications with its stamp have filled that part.',
  },
  {
    stem: 'Three firms underwrite a whole issue, and each takes some shares firm. The agreement says nothing on the credit for firm shares. An accountant works out the liability of each firm. What should come first?',
    correct: 'A note of the treatment chosen, as the division depends on it',
    wrong: [
      err('Nothing special, as each treatment gives every firm the same number', 'Thought that the treatment does not matter.', 'The total for the three is the same, but the share of each firm differs.', true),
      err('Leaving the firm shares out, as they are not part of the issue', 'Took firm shares as an addition to the issue.', 'They are shares of this issue, so they reduce what is left for others.'),
      err('Dividing the firm shares themselves equally among the three', 'Shared the shares in place of the credit.', 'Each firm takes the number that it promised.'),
    ],
    why: 'The credit may go to the firm that takes the shares or to all three. Both are used, so the choice must be stated.',
  },
  {
    stem: 'An underwriter passed half of its risk to a sub-underwriter. The issue failed, and the sub-underwriter cannot pay for its shares. From whom can the company claim the price of these shares?',
    correct: 'From the underwriter, who promised to take them up',
    wrong: [
      err('From the sub-underwriter only, who had accepted the risk', 'Took the sub-underwriter as a party to the company’s contract.', 'The company has no contract with it.', true),
      err('From nobody, as the risk was passed on and has failed', 'Thought that passing on a risk ends one’s own promise.', 'The underwriter stays bound to the company for all it underwrote.'),
      err('From both in equal parts, as each carried half of the risk', 'Split the claim as the two firms split the risk.', 'Their arrangement binds only the two of them.'),
    ],
    why: 'Sub-underwriting is arranged between the two firms. It leaves the promise made to the company as it was.',
  },
  {
    stem: 'A firm underwrites 40,000 shares and takes 5,000 firm. The public over-subscribes the issue. Under the agreement firm shares are allotted first. What does the firm get?',
    correct: '5,000 shares, and commission on the shares underwritten',
    wrong: [
      err('No shares, as the public has applied for all of them', 'Treated the firm promise like the ordinary one.', 'Shares taken firm are allotted whatever the public does.', true),
      err('5,000 shares, but no commission, as nothing was left', 'Tied the commission to shares that are left.', 'The risk on the shares underwritten was carried until the issue closed.'),
      err('40,000 shares, as it underwrote that number', 'Took the promise for a purchase.', 'Only the shares that are left are taken up, and here none are.'),
    ],
    why: 'The firm promise is a purchase. The ordinary promise is a cover for shares that are left, and it is paid for by commission.',
  },
  {
    stem: 'A company wants to place all its new shares with three investment funds, without an offer to the public. A firm asks for commission for “underwriting” the placement. May the company pay it such commission?',
    correct: 'No, as the shares are not offered to the public',
    wrong: [
      err('Yes, up to 5% of the issue price, as for any issue of shares', 'Applied the limit without its first condition.', 'The Rules forbid commission to an underwriter on securities not offered to the public.', true),
      err('Yes, if the articles allow it, as the articles decide', 'Let the articles overrule the Rules.', 'The articles can lower the limit but cannot lift the ban.'),
      err('Yes, but only out of profits and not out of the proceeds', 'Confused the source of payment with the right to pay.', 'Both sources are open where commission may be paid. Here it may not.'),
    ],
    why: 'Underwriting commission is for the risk of an offer to the public. Without such an offer there is none to pay.',
  },
  {
    stem: 'Unmarked applications may be shared by the shares underwritten, or by the shares underwritten less marked applications. Firm X brought in far more marked applications for its size than the others. Which basis is better for X, if nobody has an excess?',
    correct: 'The shares underwritten, as the ratio is not cut by its marked applications',
    wrong: [
      err('The shares underwritten less marked applications, as this counts its marked ones', 'Thought that the deduction raises the share.', 'The deduction makes the weight of X smaller, so it gets less credit.', true),
      err('Both are equal, as the total of unmarked applications does not change', 'Looked at the total and not at the share.', 'The total is fixed, but the ratio in which it is shared is not.'),
      err('Neither, as unmarked applications are for the company only', 'Applied the rule for a part of the issue.', 'With the whole issue underwritten, these applications are shared by the firms.'),
    ],
    why: 'On the second basis X has a smaller weight, because its marked applications are taken off. So it gets less credit for unmarked ones.',
  },
];
const scenes = sceneTemplate({ id: 'A72.judge-the-case', conceptId: 'c1', difficulty: 'complex', scenes: SCENES, hints: ['What was promised, by whom, and for how many shares?'] });

export const wordTemplates: Template[] = [contract, terms, law, stamps, firm, entries, scenes].map(twoMarks);
export const tfTemplates: Template[] = [twoMarks(tf)];
