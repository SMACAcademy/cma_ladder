/** U11 templates, second half: several auditors together (c1), and the audit committee: which companies (c5), its members (c6), its work (c7). */
import { toDecimals } from '@/engine/math/round';
import {
  asTwoMarks, classifyTemplate, computedTextTemplate, day, err, fact, factTemplate, grab, item, money, plusMonths, say, scene, sceneTemplate, statementsTemplate,
  AS_IN_FORCE, CLIENTS, DAY_ONE, type Fact, type Scene,
} from './U08.shared';
import { dateIn } from './U09.enter';

/** Section 177 with rule 4 on the appointment of directors, in crore of rupees, as in December 2026. */
export const NEEDS = { capital: 10, turnover: 100, loans: 50 } as const;

const MIX: Fact[] = [
  fact('A branch in India may be audited by a chartered accountant who is not the company’s auditor.', 'A branch in India may be audited by any person who knows the place well.', 'Section 143(8) asks for a person qualified under the Act and appointed under section 139.'),
  fact('A branch abroad may be audited by a person qualified under the law of that country.', 'A branch abroad may be audited by an Indian chartered accountant only.', 'Section 143(8) opens the way for local auditors of that country.'),
  fact('A branch auditor may be asked to audit one branch, and the company’s auditor the others.', 'A branch auditor has to audit all branches, if one is appointed.', 'The work can be shared out branch by branch.'),
  fact('A branch auditor addresses the report to the company’s auditor.', 'A branch auditor addresses the report to the members of the company.', 'The members receive the report of the company’s auditor.'),
  fact('Books of a branch may be kept there, if proper summaries go to the registered office at intervals.', 'Books of a branch have to be kept at the registered office in the original.', 'Section 128(2) allows it, and the auditor may see them at the branch.'),
  fact('Joint auditors report on the same accounts to the same members.', 'Joint auditors report each on a branch to the main auditor.', 'That would be a branch audit.'),
  fact('A joint auditor answers alone for the work allotted to this auditor.', 'A joint auditor answers alone for the work of all the others.', 'SA 299 (Revised) ties the duty to the allotted work.'),
  fact('Joint auditors answer together for the presentation of the accounts.', 'Joint auditors leave the presentation of the accounts to the client’s judgement alone.', 'It is a common matter under SA 299 (Revised).'),
];
const mixed = statementsTemplate({ id: 'U11.statements-on-several-auditors', conceptId: 'c1', difficulty: 'complex', about: 'branch auditors and joint auditors', facts: MIX, hints: ['Separate the two: who reports to whom?', 'Watch for the words any, only, all and alone.'] });

// ---------------------------------------------------------------- c5

const which = classifyTemplate({
  id: 'U11.why-a-committee',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    listed: { label: 'Yes, as a listed public company', means: 'Every listed public company has an audit committee, whatever its size.' },
    size: { label: 'Yes, as a public company of this size', means: 'An unlisted public company needs one when it reaches a limit for capital, turnover or borrowings.' },
    small: { label: 'No, as no limit is reached', means: 'An unlisted public company below all three limits needs none.' },
    out: { label: 'No, as this kind of company is left out', means: 'Private companies, and unlisted public companies that are joint ventures, wholly owned subsidiaries or dormant, are left out.' },
  },
  ask: 'Limits for unlisted public companies as in December 2026, any one of them: paid-up capital of ₹ 10 crore or more, turnover of ₹ 100 crore or more, loans, debentures and deposits above ₹ 50 crore. Does section 177 ask for an audit committee here?',
  hints: ['What kind of company is it?', 'For an unlisted public company, one limit is enough.'],
  items: [
    item('The shares of the public company are traded on a stock exchange. Its paid-up capital is ₹ 6 crore, and it has no loans.', 'listed', 'small', 'A listing is enough, and size does not matter.'),
    item('A public company with a turnover of ₹ 40 crore had its shares listed last year.', 'listed', 'small', 'Every listed public company is covered.'),
    item('An unlisted public company has a paid-up capital of ₹ 10 crore, a turnover of ₹ 30 crore and no loans.', 'size', 'small', 'The limit for capital is reached at exactly ₹ 10 crore.'),
    item('An unlisted public company has a paid-up capital of ₹ 4 crore and a turnover of ₹ 160 crore.', 'size', 'small', 'The turnover is above ₹ 100 crore, and one limit is enough.'),
    item('An unlisted public company has a paid-up capital of ₹ 3 crore, a turnover of ₹ 60 crore and debentures of ₹ 72 crore.', 'size', 'small', 'Loans, debentures and deposits are above ₹ 50 crore.'),
    item('An unlisted public company has a paid-up capital of ₹ 8 crore, a turnover of ₹ 90 crore and loans of ₹ 20 crore.', 'small', 'size', 'Each figure is below its own limit.'),
    item('An unlisted public company has a paid-up capital of ₹ 5 crore, a turnover of ₹ 55 crore and loans of ₹ 48 crore.', 'small', 'size', 'None of the three figures reaches its own limit.'),
    item('A private company has a paid-up capital of ₹ 25 crore and a turnover of ₹ 300 crore.', 'out', 'size', 'The limits speak of public companies.'),
    item('An unlisted public company with a turnover of ₹ 250 crore is a wholly owned subsidiary.', 'out', 'size', 'Unlisted wholly owned subsidiaries are left out by rule 4.'),
    item('An unlisted public company with a paid-up capital of ₹ 30 crore is a joint venture of two groups.', 'out', 'size', 'Unlisted joint ventures are left out by rule 4.'),
  ],
});

const NEED = {
  none: 'No, as none of the three limits is reached',
  capital: 'Yes, but only because of the capital',
  turnover: 'Yes, but only because of the turnover',
  loans: 'Yes, but only because of the borrowings',
} as const;
type Ground = keyof typeof NEED;
const groundOf = (c: number, t: number, l: number): Ground => (c >= NEEDS.capital ? 'capital' : t >= NEEDS.turnover ? 'turnover' : l > NEEDS.loans ? 'loans' : 'none');

const needed = computedTextTemplate({
  id: 'U11.which-limit-is-reached',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const at: Ground = rng.pick(['none', 'capital', 'turnover', 'loans', 'loans', 'capital']);
    const capital = at === 'capital' ? rng.pick([10, 11, 14, 22]) : rng.pick([3, 5, 7.5, 9]);
    const turnover = at === 'turnover' ? rng.pick([100, 108, 135, 180]) : rng.pick([42, 65, 88, 96]);
    const parts = at === 'loans' ? rng.pick([[31, 14, 9], [28, 18, 6], [40, 11, 5], [22, 25, 12]] as const) : rng.pick([[28, 12, 8], [24, 15, 6], [18, 20, 9], [33, 10, 4]] as const);
    const sum = parts[0] + parts[1] + parts[2];
    const line: Record<Exclude<Ground, 'none'>, string> = {
      capital: `The paid-up capital of ₹ ${capital} crore ${capital >= NEEDS.capital ? 'reaches' : 'is below'} the limit of ₹ 10 crore.`,
      turnover: `The turnover of ₹ ${turnover} crore ${turnover >= NEEDS.turnover ? 'reaches' : 'is below'} the limit of ₹ 100 crore.`,
      loans: `Bank loans, debentures and deposits make ₹ ${sum} crore together, which ${sum > NEEDS.loans ? 'exceeds' : 'does not exceed'} ₹ 50 crore.`,
    };
    const word = { capital: 'capital', turnover: 'turnover', loans: 'borrowings' } as const;
    const keyed: Ground = at === 'none' ? 'loans' : 'none';
    const wrong = (['none', 'capital', 'turnover', 'loans'] as const).filter((g) => g !== at);
    return {
      text: `${rng.pick(CLIENTS)} Ltd. is an unlisted public company, and it is no joint venture, no wholly owned subsidiary and not dormant. Its last audited accounts show: paid-up capital ₹ ${capital} crore, turnover ₹ ${turnover} crore, bank loans ₹ ${parts[0]} crore, debentures ₹ ${parts[1]} crore, public deposits ₹ ${parts[2]} crore. Does it need an audit committee?`,
      conventions: ['Limits, any one of them: paid-up capital of ₹ 10 crore or more; turnover of ₹ 100 crore or more; loans, debentures and deposits together above ₹ 50 crore.', AS_IN_FORCE],
      hints: ['Add up loans, debentures and deposits.', 'Compare each of the three figures with its own limit.'],
      working: [{ title: 'Capital', text: line.capital }, { title: 'Turnover', text: line.turnover }, { title: 'Borrowings', text: line.loans }],
      explanation: at === 'none' ? `None of the three limits is reached. ${line.loans}` : line[at],
      correct: NEED[at],
      errors: wrong.map((g) => (g === 'none'
        ? err(NEED.none, 'Overlooked the limit that is reached.', at === 'none' ? '' : line[at], g === keyed || undefined)
        : err(NEED[g], `Took the ${word[g]} for large enough.`, line[g], g === keyed || undefined))),
    };
  },
  check(q) {
    const g = (re: RegExp) => Number(re.exec(q.prompt.text)?.[1] ?? 'x');
    return NEED[groundOf(g(/paid-up capital ₹ ([\d.]+)/), g(/turnover ₹ ([\d.]+)/), g(/bank loans ₹ ([\d.]+)/) + g(/debentures ₹ ([\d.]+)/) + g(/public deposits ₹ ([\d.]+)/))];
  },
});

// ---------------------------------------------------------------- c6

const CM: Fact[] = [
  fact('Under the Act, an audit committee has at least three directors.', 'Under the Act, an audit committee has at least seven directors.', 'Section 177(2) sets the minimum at three.'),
  fact('Independent directors form the majority of an audit committee.', 'Managing directors form the majority of an audit committee.', 'The committee is meant to watch over the management.'),
  fact('Chairpersons of audit committees must be able to read financial statements.', 'Chairpersons of audit committees need not understand financial statements.', 'Section 177(2) asks this of most members, including the chairperson.'),
  fact('Members of an audit committee are directors of the company.', 'Members of an audit committee are partners of the audit firm.', 'It is a committee of the board.'),
  fact('Boards set the terms of reference of the audit committee in writing.', 'Banks set the terms of reference of the audit committee in writing.', 'Section 177(4) leaves the terms to the board, with a minimum list.'),
  fact('The board’s report names the members of the audit committee.', 'The board’s report keeps the members of the audit committee secret.', 'Section 177(8) asks for the composition of the committee.'),
];
const trueCommittee = factTemplate({ id: 'U11.true-of-the-members', conceptId: 'c6', difficulty: 'easy', about: 'the members of an audit committee under the Companies Act', facts: CM, hints: ['Whom should this committee watch?', 'Who can do this without a conflict of interest?'] });

const FIT = {
  ok: 'It meets the rules of the Act',
  few: 'It has too few members',
  dependent: 'It has too few independent directors',
  chair: 'Its chairperson does not fit',
} as const;
type Fit = keyof typeof FIT;
const fitOf = (n: number, ind: number, chairReads: boolean): Fit => (n < 3 ? 'few' : ind * 2 <= n ? 'dependent' : chairReads ? 'ok' : 'chair');
const valid = computedTextTemplate({
  id: 'U11.is-this-committee-in-order',
  conceptId: 'c6',
  difficulty: 'complex',
  build(rng) {
    const at: Fit = rng.pick(['ok', 'few', 'dependent', 'dependent', 'chair']);
    const n = at === 'few' ? 2 : rng.pick([3, 4, 5, 6]);
    const most = Math.floor(n / 2) + 1;
    const ind = at === 'few' ? 2 : at === 'dependent' ? most - 1 : rng.pick([most, Math.min(n, most + 1)]);
    const reads = at !== 'chair';
    const line: Record<Exclude<Fit, 'ok'>, string> = {
      few: n < 3 ? 'The Act asks for at least three directors, and there are two.' : `The Act asks for at least three directors, and there are ${n}.`,
      dependent: `Independent directors must be more than half. More than half of ${n} is ${most}, and there ${ind === 1 ? 'is 1' : `are ${ind}`}.`,
      chair: reads ? 'The chairperson can read financial statements, as the Act asks.' : 'The chairperson has to be able to read financial statements.',
    };
    const keyed: Fit = at === 'ok' ? 'dependent' : 'ok';
    const wrong = (['few', 'dependent', 'chair', 'ok'] as const).filter((x) => x !== at);
    return {
      text: `${rng.pick(CLIENTS)} Ltd., an unlisted public company, needs an audit committee under section 177. The board chooses ${n} directors, and ${ind === n ? 'all of them are' : ind === 1 ? 'one of them is' : `${ind} of them are`} independent. ${reads ? 'All of them, including the chairperson, understand financial statements.' : 'All of them understand financial statements, except the chairperson, who is an engineer and cannot read them.'} What is right under the Act?`,
      conventions: [AS_IN_FORCE],
      hints: ['Check three things: number, independence, understanding of accounts.', 'A majority is more than half.'],
      working: [{ title: 'Number', text: line.few }, { title: 'Independence', text: line.dependent }, { title: 'Understanding of accounts', text: line.chair }],
      explanation: at === 'ok' ? 'Number, majority and understanding of accounts are all in order.' : line[at],
      correct: FIT[at],
      errors: wrong.map((x) => (x === 'ok'
        ? err(FIT.ok, 'Overlooked the fault.', at === 'ok' ? '' : line[at], x === keyed || undefined)
        : err(FIT[x], 'Saw a fault where there is none.', line[x], x === keyed || undefined))),
    };
  },
  check(q) {
    const t = q.prompt.text;
    const n = grab(q, /chooses (\d+) directors/);
    return FIT[fitOf(n, /all of them are/.test(t) ? n : /one of them is/.test(t) ? 1 : grab(q, /and (\d+) of them are/), !/cannot read/.test(t))];
  },
});

const present = (n: number, own: 'one' | 'two') => `${n} members, among them ${own} independent ${own === 'one' ? 'director' : 'directors'}`;
const quorum = computedTextTemplate({
  id: 'U11.quorum-of-a-listed-company',
  conceptId: 'c6',
  difficulty: 'medium',
  build(rng) {
    const n = rng.pick([4, 5, 6, 7, 8, 9, 10, 12]);
    const third = n / 3;
    const up = Math.ceil(third);
    const answer = Math.max(2, up);
    const most = Math.floor(n / 2) + 1;
    return {
      text: `The audit committee of ${rng.pick(CLIENTS)} Ltd., a listed company, has ${n} members. Under the SEBI regulations on listed companies, who has to be present at least for a valid meeting?`,
      conventions: ['A part of a member is rounded up.', AS_IN_FORCE],
      hints: ['Work out one third of the members, and compare it with two.', 'The regulations also name a number of independent directors.'],
      working: [{ title: 'One third', text: `${n} ÷ 3 = ${Number.isInteger(third) ? third : `${toDecimals(third, 2)}, rounded up to ${up}`}` }, { title: 'The greater number', text: `2 or ${up}: ${answer}` }, { title: 'Independent directors', text: 'at least two of those present' }],
      explanation: `The quorum is two members or one third, whichever is greater, with at least two independent directors. The greater of 2 and ${up} is ${answer}.`,
      correct: present(answer, 'two'),
      errors: [
        err(present(answer, 'one'), 'Asked for one independent director.', 'The regulations ask for at least two of them.'),
        answer > 2
          ? err(present(2, 'two'), 'Stopped at two members.', `One third of ${n} is more than two.`, true)
          : err(present(most, 'two'), 'Took a majority of the members.', 'The quorum is two members or one third.', true),
        answer > 2
          ? err(present(most, 'two'), 'Took a majority of the members.', 'The quorum is two members or one third.')
          : err(present(n, 'two'), 'Asked for all members.', 'The quorum is two members or one third.'),
      ],
    };
  },
  check: (q) => present(Math.max(2, Math.ceil(grab(q, /has (\d+) members/) / 3)), 'two'),
});

// ---------------------------------------------------------------- c7

const task = classifyTemplate({
  id: 'U11.whose-task',
  conceptId: 'c7',
  difficulty: 'easy',
  cats: {
    committee: { label: 'The audit committee', means: 'It recommends, reviews and watches, on behalf of the board.' },
    auditor: { label: 'The statutory auditor', means: 'The auditor gives an own opinion on the accounts.' },
    members: { label: 'The members in general meeting', means: 'They appoint the auditor and receive the report.' },
    managers: { label: 'The managers of the company', means: 'They run the business and keep the books day by day.' },
  },
  ask: 'Whose task is this in a listed company that is no government company?',
  hints: ['Run, watch, judge or decide?'],
  items: [
    item('Recommending a firm to the board as the next auditor, and the terms for it.', 'committee', 'members', 'Recommendation is the first task in section 177(4). The appointment itself is made by the members.'),
    item('Watching whether the auditor stays independent and works well.', 'committee', 'managers', 'Section 177(4) names the review of independence and performance.'),
    item('Approving a contract with a firm of a director’s spouse beforehand, as a deal with a related party.', 'committee', 'auditor', 'Deals with related parties need the approval of the committee.'),
    item('Looking into loans and investments between companies on behalf of the board.', 'committee', 'managers', 'Scrutiny of inter-corporate loans and investments is on the list.'),
    item('Checking on behalf of the board whether money from a public offer went where the offer said.', 'committee', 'auditor', 'Monitoring the end use of the funds is on the list.'),
    item('Giving an opinion on whether the accounts show a true and fair view.', 'auditor', 'committee', 'The opinion is given in the audit report.'),
    item('Choosing the samples to be tested in the statutory audit.', 'auditor', 'committee', 'The auditor decides on the extent of the tests.'),
    item('Appointing the audit firm for a term of five years by an ordinary resolution.', 'members', 'committee', 'The committee recommends, the board proposes and the members appoint.'),
    item('Voting on the removal of an auditor by a special resolution.', 'members', 'managers', 'Removal needs a special resolution of the members.'),
    item('Entering the invoices in the books every day.', 'managers', 'auditor', 'Keeping the books is a task of the company, and an auditor may not do it.'),
    item('Counting the stock at the year end and preparing the lists.', 'managers', 'auditor', 'The company counts, and the auditor watches and tests.'),
  ],
});

const WORK: Scene[] = [
  scene('The audit committee recommends a firm as auditor. The board prefers another firm. What does the board have to do under the rules?', 'Send it back to the committee with reasons', 'If the board disagrees, it refers the recommendation back with reasons. If the committee stays with its view, the board tells the members the reasons for its own.', ['Appoint its own choice without a word', 'Passed over the committee.', 'Reasons have to be given.'], ['Accept it, as the committee decides', 'Made the committee the last word.', 'It recommends, and the members appoint.'], ['Ask the Registrar to choose one of the two', 'Invented an act of the Registrar.', 'The members decide in the end.']),
  scene('The committee discusses the audit report. The auditor wants to speak, and then to vote on the committee’s comments. What is allowed?', 'To speak, but not to vote', 'Auditors and key managerial persons have a right to be heard when the report is considered, but no right to vote.', ['To speak and to vote', 'Added a vote.', 'Section 177(7) denies it.'], ['To vote, but not to speak', 'Turned the rule round.', 'The section gives a hearing.'], ['Neither to speak nor to vote', 'Overlooked the right to be heard.', 'Section 177(7) gives it.']),
  scene('The committee suspects that a big order was invented. The finance head says, “Your members may look at reports only, not at our records.” What is right?', 'The committee has full access to the records', 'It may investigate matters within its terms and has full access to the information in the records. It may also take advice from outside.', ['The finance head is right, as records are for managers', 'Set the managers above the committee.', 'Section 177(6) gives full access.'], ['The committee may ask, but only through the auditor', 'Added a go-between.', 'The right belongs to the committee itself.'], ['The committee may see them after the year has ended', 'Added a limit in time.', 'The section names none.']),
  scene('The board has not accepted an important recommendation of the audit committee. What do the members learn of it?', 'The board’s report tells it, with the reasons', 'Section 177(8) asks for the disclosure of recommendations that were not accepted, with reasons.', ['Nothing, as this is a matter inside the board', 'Kept the members in the dark.', 'The Act asks for disclosure.'], ['The auditor’s report tells it, with the reasons', 'Named the wrong report.', 'It is told in the board’s report.'], ['The newspapers tell it, with a picture of the board', 'Invented an announcement.', 'The place is the board’s report.']),
  scene('A clerk of a listed company sees that the purchase head takes bribes and fears for the job. What does section 177 provide for such a case?', 'A vigil mechanism with protection for those who report', 'Listed companies and some others set up a channel for genuine concerns, with safeguards and, in exceptional cases, direct access to the committee’s chairperson.', ['A duty to prove the bribe before saying a word', 'Asked too much of the clerk.', 'A genuine concern is enough.'], ['A reward of one half of the amount that is found', 'Invented a reward.', 'The section protects, and it does not pay.'], ['A duty to stay silent until the next audit begins', 'Turned the purpose round.', 'The channel is there so that people speak.']),
  scene('An employee reports invented stories against a colleague again and again through the vigil mechanism. What may the committee do?', 'Take suitable action, such as a reprimand', 'The rules allow action against somebody who files frivolous complaints repeatedly.', ['Close the channel for all employees', 'Punished everybody.', 'The channel has to stay open.'], ['Nothing, as each report is protected', 'Protected abuse as well.', 'Protection is for genuine concerns.'], ['Dismiss the colleague to have peace', 'Punished the victim.', 'The stories were invented.']),
  scene('A company has regular purchases from a sister company, hundreds a year. Must the audit committee approve each of them one by one?', 'No, it may give an omnibus approval for the year', 'The Act allows an omnibus approval, under conditions such as a highest value.', ['Yes, each one on the day of the purchase', 'Overlooked the omnibus approval.', 'It was made for repeated deals.'], ['No, as purchases need no approval at all', 'Dropped the approval.', 'The seller is a related party.'], ['Yes, and the auditor signs each of them', 'Drew the auditor into the management.', 'The auditor approves no contracts.']),
  scene('An unlisted public company owes ₹ 80 crore to banks. Its board calls a vigil mechanism “a matter for listed companies”. What is right, as in December 2026?', 'It is needed, as bank loans exceed ₹ 50 crore', 'The duty covers listed companies, companies that take deposits from the public, and those with more than ₹ 50 crore from banks and public financial institutions.', ['The board is right, as the shares are not listed', 'Stopped at the first group.', 'Two more groups are covered.'], ['It is needed only if an employee asks for it', 'Added a condition.', 'The duty does not wait for a request.'], ['It is needed only from ₹ 100 crore of bank loans', 'Took a wrong limit.', 'The limit is ₹ 50 crore.']),
  scene('The audit committee of a listed company met in April and then in October, and it plans two more meetings before March. What does regulation 18 of the SEBI listing regulations say?', 'The gap was too long, as 120 days are the limit', 'The committee meets at least four times in a financial year, with no more than 120 days between two meetings.', ['All is in order, as four meetings are held', 'Counted the meetings only.', 'The gap between two meetings is limited as well.'], ['Two meetings a year would have been enough', 'Made the rule too light.', 'The regulation asks for four.'], ['The committee has to meet in every month', 'Made the rule too strict.', 'Four meetings with a limited gap are enough.']),
  scene('A company with an audit committee wants to sell a building to one of its directors at the market price. What is the first step under section 177?', 'The approval of the audit committee', 'Deals with related parties need the approval of the committee, and a director is a related party.', ['The approval of the statutory auditor', 'Gave the auditor a part in the business.', 'The auditor examines later.'], ['No approval, as the price is fair', 'Took a fair price for an exception.', 'Whether it is fair is what the committee looks at.'], ['The approval of the internal auditor', 'Named a person without this power.', 'The committee approves.']),
  scene('A director made a purchase of ₹ 80 lakh from a related party for the company, without the audit committee. It learns of it after five weeks. What can the committee do under section 177?', 'Ratify it within three months of the transaction', 'For amounts up to ₹ 1 crore the committee can ratify within three months. If it does not, the committee may set the deal aside, and the director concerned makes good a loss.', ['Nothing, as a deal cannot be approved afterwards', 'Overlooked the later step.', 'Up to ₹ 1 crore the Act allows it.'], ['Ratify it at any time before the year end', 'Left out the time limit.', 'The Act gives three months.'], ['Remove the director from the board at once', 'Gave the committee a power of the members.', 'The committee ratifies or refuses.']),
  scene('The finance head asks that the committee talks to the auditors only while the finance head is present, “to avoid mistakes”. What does section 177(5) say?', 'The committee may discuss with the auditors directly', 'It may call for the comments of the auditors on controls and scope, and discuss matters with the internal and the statutory auditors.', ['The finance head has a right to be present always', 'Gave the audited a watch over the talk.', 'The Act gives no such right.'], ['The committee may talk to the internal auditor only', 'Left out one auditor.', 'Both of them are named.'], ['The auditors may answer in writing only', 'Made up a form.', 'The Act speaks of comments and of discussion.']),
];
const work = sceneTemplate({ id: 'U11.committee-at-work', conceptId: 'c7', difficulty: 'medium', scenes: WORK, hints: ['The committee watches and recommends. Who runs, and who decides?'] });

const DONE = [day(2025, 11, 12), day(2026, 1, 20), day(2026, 2, 16), day(2026, 3, 9), day(2026, 4, 14), day(2026, 5, 18), day(2026, 6, 5), day(2026, 7, 22), day(2026, 8, 11)] as const;
const ratify = computedTextTemplate({
  id: 'U11.last-day-to-ratify',
  conceptId: 'c7',
  difficulty: 'medium',
  build(rng) {
    const at = rng.pick(DONE);
    const right = say(plusMonths(at, 3));
    const cost = money(rng.pick([18, 24, 36, 45, 60, 75, 88]) * 100_000);
    return {
      text: `On ${say(at)} an officer of ${rng.pick(CLIENTS)} Ltd. bought goods for ${cost} from a related party and did not ask the audit committee, although its approval was needed. Until which day can the committee still ratify the deal, so that it does not become voidable for this reason?`,
      conventions: ['Section 177 gives three months from the date of the deal, for deals of up to ₹ 1 crore.', DAY_ONE, AS_IN_FORCE],
      hints: ['Is the amount within ₹ 1 crore?', 'Count three calendar months.'],
      working: [{ title: 'Amount', text: `${cost} is not above ₹ 1 crore, so the rule applies` }, { title: 'Three months', text: `${say(at)} + 3 months = ${right}` }],
      explanation: `The committee can ratify the deal until ${right}. After that the deal is voidable at the option of the committee.`,
      correct: right,
      errors: [
        err(say(plusMonths(at, 1)), 'Counted one month.', 'The section gives three months.'),
        err(say(plusMonths(at, 2)), 'Counted two months.', 'The section gives three months.'),
        err(say(plusMonths(at, 6)), 'Counted six months.', 'The section gives three months.', true),
      ],
    };
  },
  check: (q) => say(plusMonths(dateIn(q.prompt.text, /On (\d+ \w+ \d{4})/), 3)),
});

const ST: Fact[] = [
  fact('An audit committee may take advice from outside the company.', 'An audit committee may take advice only from the managing director.', 'Section 177(6) allows professional advice from outside.'),
  fact('The internal auditor may be asked to discuss matters with the audit committee.', 'The internal auditor is barred from talking to the audit committee.', 'Section 177(5) names internal and statutory auditors and the management.'),
  fact('Recommendations of the committee that the board has rejected are disclosed.', 'Recommendations of the committee that the board has rejected are destroyed.', 'The board’s report gives them, with the reasons.'),
  fact('An audit committee recommends the pay of the auditor.', 'An audit committee pays the auditor out of its own funds.', 'It recommends the appointment, the remuneration and the terms.'),
  fact('The auditor may be heard by the audit committee on the audit report.', 'The auditor may outvote the audit committee on the audit report.', 'Section 177(7) gives a hearing without a vote.'),
  fact('An audit committee looks into internal financial controls and the management of risks.', 'An audit committee takes over the daily control of cash and stock.', 'It evaluates the systems, and the managers run them.'),
  fact('Private companies are outside section 177 on audit committees, whatever their turnover.', 'Private companies need an audit committee from a turnover of ₹ 100 crore.', 'The section and the limits are written for public companies.'),
  fact('A listed company’s audit committee meets at least four times in a financial year.', 'A listed company’s audit committee meets once, just before the annual general meeting.', 'The SEBI regulations ask for four meetings, with no more than 120 days between two of them.'),
];
const stated = statementsTemplate({ id: 'U11.statements-on-the-committee', conceptId: 'c7', difficulty: 'complex', about: 'audit committees, under the law in force in December 2026', facts: ST, hints: ['A committee recommends and watches. It does not run the company.'] });

export const committeeTemplates = asTwoMarks(mixed, which, needed, trueCommittee, valid, quorum, task, work, ratify, stated);
