/** U22.d1 to U22.d4: the law and the special points of a society; its overdue loans and its surplus; a town with its tax register, its grant and the kinds of public audit; and a short note on the audit of local bodies. */
import { rupees } from '@/generators/C/costing.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Point } from './U01.kit';

const half = (p: Point): Point => ({ ...p, marks: 0.5 });
const amounts = (t: string) => [...t.matchAll(/₹ ([\d,]*\d)/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
const linesOf = (s: DeskSheet) => s.answer.flatMap((a) => a.text.split('\n')).filter((l) => /^\d\. /.test(l));
const ROMAN = ['i', 'ii', 'iii'] as const;

interface Case { text: string; point: Point; act?: '1912' | '2002' }
const cases = (list: readonly Case[]) => ({ items: list.map((c) => c.text), points: list.map((c, i) => ({ ...c.point, head: `(${ROMAN[i]}) ${c.point.head}` })) });
/** Each case of the question is answered in its own line with the point that belongs to it. */
function casesFit(s: DeskSheet, lines: readonly string[], bank: readonly Case[]): boolean {
  const asked = [...s.prompt.text.matchAll(/^\((?:i|ii|iii)\) (.+)$/gm)].map((m) => m[1]!);
  return asked.length >= 2 && asked.every((t, i) => { const c = bank.find((x) => x.text === t); return c !== undefined && (lines[i] ?? '').includes(c.point.head); });
}

// ---------------------------------------------------------------- d1 the law of a society

const FORMS = [
  { text: 'was registered under the Co-operative Societies Act, 1912 and works in one State', who: point('Auditor', 'under section 17 the Registrar audits the society, or authorises somebody to do so.', 'the Registrar or an authorised person'), when: point('Time and scope', 'the audit takes place at least once a year. It includes an examination of overdue debts and a valuation of the assets and liabilities.', 'once a year; overdue debts and valuation') },
  { text: 'has members in four States and was registered under the Multi-State Co-operative Societies Act, 2002', who: point('Auditor', 'the members appoint a chartered accountant at each annual general meeting, from a panel approved by the Central Registrar.', 'a chartered accountant from the panel, appointed by the members'), when: point('Time and bars', 'the report is due within six months of the year end. Somebody who works for the society, or owes it more than ₹ 1,000, may not be appointed.', 'six months; a bar on employees and debtors') },
] as const;

const POINTS: readonly Point[] = [
  point('Bye-laws', 'what may the society do, and who decides?'),
  point('Register of members', 'who is a member, and were all admitted in due form?'),
  point('Shares', 'does anybody hold more than the law allows?'),
  point('Loans', 'were they given to members only, and within the limits of the bye-laws?'),
  point('Overdue debts', 'how old are they, and what can still be recovered?'),
  point('Borrowing', 'are deposits and loans within what the law and the bye-laws allow?'),
  point('Investments', 'is the money in places that the law allows?'),
  point('Reserve fund', 'was the share of the profit that the law asks for carried to it?'),
];

const BREACH: readonly Case[] = [
  { text: 'The society lent ₹ 5 lakh to a trader who is not a member, although its bye-laws allow loans to members only. The loan was repaid on time.', point: point('Loan to an outsider', 'loans are meant for members. The good result does not cure the breach, so it is reported.', 'a breach, although it was repaid') },
  { text: 'Overdue loans of ₹ 80 lakh fell to ₹ 6 lakh, as the same borrowers got new loans in the last week of March.', point: point('Renewed loans', 'nothing was repaid. The old loans were renewed, and the auditor reports the true amount that is overdue.', 'renewed and not repaid') },
  { text: 'Interest of ₹ 7 lakh on loans that have been overdue for four years is shown as income, and a dividend is to be paid out of it.', point: point('Interest not received', 'it is unlikely to come in. It should be kept out of the surplus, or the dividend would be paid from the savings of the members.', 'keep it out of the surplus that is shared') },
  { text: 'Nine borrowers wrote to the auditor that they had never asked for a loan.', point: point('Unknown loans', 'the loans may have been taken by somebody inside in false names. The auditor examines the applications, the signatures and who got the money.', 'possible fraud with false names; trace the money') },
  { act: '1912', text: 'The society’s deposits from outsiders were above the limit of its bye-laws from June to January, but not on 31 March.', point: point('Limit on deposits', 'the limit holds on every day. The breach during the year is reported.', 'a breach during the year is a breach') },
  { act: '2002', text: 'The society took deposits of ₹ 90 lakh from people who are not its members.', point: point('Deposits from outsiders', 'a multi-State society may take deposits only from its voting members. The auditor reports the breach.', 'deposits only from voting members') },
];

function buildSociety(rng: Rng): DeskSheet {
  const form = rng.pick(FORMS);
  const act = form.text.includes('Act, 1912') ? '1912' : '2002';
  const c = cases(rng.shuffle(BREACH.filter((x) => x.act === undefined || x.act === act)).slice(0, 3));
  return sheet({
    story: `${rng.pick(['Annapurna Credit Society', 'Shramik Credit Society', 'Harit Farmers’ Credit Society', 'Karigar Weavers’ Credit Society'])} ${form.text}.`,
    parts: [
      { ask: 'Who audits this society, and what does the Act say on the time and on the scope or the person?', title: 'The audit under the Act', points: [form.who, form.when] },
      { ask: 'State four special points that the auditor of a co-operative society looks into.', title: 'Special points', points: rng.shuffle(POINTS).slice(0, 4).map(half), after: 'Any other point that is special to a society earns the mark too.' },
      { ask: 'The auditor finds these facts. What does each mean for the audit?', items: c.items, title: 'Three facts', points: c.points },
    ],
    watch: ['Name the Act first. The answer depends on it.', 'A breach stays a breach, even if the society gained by it.', 'For each overdue loan ask whether money came in from outside the society.'],
  });
}
const checkSociety = (s: DeskSheet): boolean => {
  const lines = linesOf(s);
  return (lines[0] ?? '').includes(s.prompt.text.includes('Act, 1912') ? 'the Registrar audits' : 'the members appoint') && casesFit(s, lines.slice(6), BREACH);
};

// ---------------------------------------------------------------- d2 overdue loans and surplus

const AGES = ['Up to 1 year', 'More than 1 and up to 3 years', 'More than 3 years'] as const;
const ENDS: readonly { ask: string; title: string; points: readonly Point[] }[] = [
  { ask: 'How does the auditor test whether the list of overdue loans is complete and true? Give two steps.', title: 'Testing the list', points: [point('Ledger', 'the auditor picks loan accounts, works out the due dates, and looks for them on the list.', 'from the loan accounts to the list'), point('New loans and letters', 'the auditor looks for new loans to old debtors near the year end, and writes to some borrowers.', 'renewed loans, letters to borrowers')] },
  { ask: 'The committee wants to pay the dividend on the uncorrected profit. What does the auditor explain, and what follows for the report?', title: 'The dividend', points: [point('Explanation', 'a part of that profit was never earned. The dividend would come out of the savings of the members.', 'it would be paid out of the members’ savings'), point('Report', 'if the accounts are not corrected and the amount is material, the auditor modifies the opinion and gives the figures.', 'a modified opinion, with the figures')] },
  { ask: 'Why does the law on co-operatives ask for a reserve fund, and where may its money be placed?', title: 'The reserve fund', points: [point('Reason', 'many small members would be hurt by a loss, and new capital is hard to find. The reserve bears the loss first.', 'a cushion for losses'), point('Placing', 'only in the ways that the Act, the rules and the bye-laws name. The auditor compares each investment with them.', 'only as the law and the bye-laws allow')] },
];

function buildSurplus(rng: Rng): DeskSheet {
  const loans = [10_000 * rng.int(40, 90), 10_000 * rng.int(20, 50), 10_000 * rng.int(8, 25)];
  const rates = rng.pick([[10, 30, 100], [10, 40, 100], [5, 50, 100]] as const);
  const need = loans.reduce((t, l, i) => t + (l * rates[i]!) / 100, 0);
  const held = 10_000 * Math.max(2, Math.round((need * rng.pick([0.3, 0.4, 0.5])) / 10_000));
  const short = need - held;
  const interest = 10_000 * rng.int(15, 60);
  const net = 100_000 * rng.int(18, 45);
  const profit = net + short + interest;
  const end = rng.pick(ENDS);
  const left = (net * 64) / 100;
  return sheet({
    story: `${rng.pick(['Annapurna Credit Society', 'Shramik Credit Society', 'Harit Farmers’ Credit Society', 'Vasundhara Credit Society'])}, a multi-State society, shows a net profit of ${rupees(profit)}. It includes ${rupees(interest)} of interest on overdue loans that will hardly ever be paid. The provision on overdue loans in the books is ${rupees(held)}. The table shows the overdue loans, and the provision that the rules of the society ask for.`,
    tables: [{ caption: 'Overdue loans to members', head: ['Overdue for', 'Loans', 'Provision'], rows: AGES.map((a, i) => [a, rupees(loans[i]!), `${rates[i]!}%`]) }],
    parts: [
      {
        ask: 'How much provision is missing, and what is the corrected net profit?',
        title: 'Provision and profit',
        points: [
          point('Provision needed', `${AGES.map((_, i) => `${rupees(loans[i]!)} × ${rates[i]!}% = ${rupees((loans[i]! * rates[i]!) / 100)}`).join('; ')}. Together ${rupees(need)}.`, `each age at its rate, ${rupees(need)}`),
          point('Provision missing', `${rupees(need)} − ${rupees(held)} = ${rupees(short)}.`, `less what is held: ${rupees(short)}`),
          point('Corrected net profit', `${rupees(profit)} − ${rupees(interest)} − ${rupees(short)} = ${rupees(net)}.`, `less the interest and the missing provision: ${rupees(net)}`),
        ],
      },
      {
        ask: 'The law asks for at least 25% of the net profit for the reserve fund, at least 10% for unforeseen losses, and 1% for the education fund. How much is left at most for dividend and other uses?',
        title: 'Use of the surplus',
        points: [
          point('Set aside', `${rupees(net)} × 25% = ${rupees(net / 4)}, × 10% = ${rupees(net / 10)}, and × 1% = ${rupees(net / 100)}. Together ${rupees((net * 36) / 100)}.`, `three parts of the corrected profit, ${rupees((net * 36) / 100)}`),
          point('Left', `${rupees(net)} − ${rupees((net * 36) / 100)} = ${rupees(left)}.`, `the rest, ${rupees(left)}`),
        ],
      },
      { ask: end.ask, title: end.title, points: end.points },
    ],
    conventions: ['Ignore tax.', 'Each share is a percentage of the corrected net profit.', 'The society made a loss two years ago, so nothing is due to the rehabilitation fund.'],
    watch: ['Correct the profit first. The reserves are worked out on the corrected figure.', 'Take off the provision that is already in the books.', 'A later figure that follows from your own earlier one earns its mark.'],
  });
}
function checkSurplus(s: DeskSheet): boolean {
  const [profit, interest, held] = amounts(s.prompt.text) as [number, number, number];
  const need = (s.prompt.tables?.[0]?.rows ?? []).reduce((t, r) => t + (amounts(r[1]!)[0]! * Number(r[2]!.replace('%', ''))) / 100, 0);
  const net = profit - interest - (need - held);
  const ends = linesOf(s).slice(0, 5).map((l) => amounts(l).at(-1)!);
  return [need, need - held, net, 0.36 * net, 0.64 * net].every((x, i) => Math.abs(x - ends[i]!) < 0.5);
}

// ---------------------------------------------------------------- d3 a town

const PUBLIC: readonly Case[] = [
  { text: 'A road was sanctioned in due form, but leads only to the farm of a councillor.', point: point('Propriety', 'all rules may have been kept, but public money brought a benefit to one person.', 'propriety, with the reason') },
  { text: 'A pump house was built without the tender that the rules demand. Price and work are good.', point: point('Regularity', 'a rule was broken. The good result does not change that.', 'regularity, with the reason') },
  { text: 'New toilets were built at a low price, but nobody uses them, as there is no water.', point: point('Performance: effectiveness', 'the aim was that people use them, and this was not reached.', 'performance (effectiveness), with the reason') },
  { text: 'Three of four new dust carts stand idle each day.', point: point('Performance: efficiency', 'the town does not get out of the carts what it could.', 'performance (efficiency), with the reason') },
  { text: 'A loan of ₹ 2 crore is missing in the yearly accounts.', point: point('Financial audit', 'the accounts are materially misstated.', 'financial audit, with the reason') },
  { text: 'School benches were bought at twice the price that the next town paid for the same ones.', point: point('Performance: economy', 'the same quality could have been bought for less.', 'performance (economy), with the reason') },
];
const TOWN_ENDS: readonly { ask: string; title: string; point: Point }[] = [
  { ask: 'Who makes the law on the audit of this town, and who carries out the audit in most States?', title: 'Who audits', point: point('Law and auditor', 'the legislature of the State makes the law (Article 243Z). In most States the local fund auditor, an officer of the State, carries out the audit.', 'State legislature; local fund auditor') },
  { ask: 'How does the auditor test the wages of casual labourers on a road?', title: 'Casual labour', point: point('Test', 'the auditor compares the attendance sheets with bank accounts and addresses, and visits the site without notice to count the people.', 'sheets against bank accounts, and a visit') },
  { ask: 'What does technical guidance and support by the Comptroller and Auditor General mean for such a town?', title: 'Technical guidance', point: point('Guidance', 'the local auditors get advice and training, and some of their work is tested. As a rule the test checks do not certify the accounts.', 'advice, training, test checks, no certificate as a rule') },
];

function buildTown(rng: Rng): DeskSheet {
  const [old, due] = [100_000 * rng.int(8, 25), 100_000 * rng.int(60, 150)];
  const waived = 10_000 * rng.int(10, 50);
  const paid = 100_000 * Math.round((due * rng.pick([0.7, 0.75, 0.8])) / 100_000);
  const should = old + due - waived - paid;
  const gap = 10_000 * rng.int(8, 40);
  const [grant, interest, works] = [100_000 * rng.int(50, 90), 10_000 * rng.int(10, 40), 100_000 * rng.int(20, 35)];
  const ahead = 100_000 * rng.int(4, 12);
  const open = grant + interest - works;
  const c = cases(rng.shuffle(PUBLIC).slice(0, 3));
  const end = rng.pick(TOWN_ENDS);
  return sheet({
    story: `The auditor of the town of ${rng.pick(['Ambagaon', 'Belapuri', 'Chandwadi', 'Devipur'])} works on two areas.\n- **Property tax.** On 1 April ${rupees(old)} was unpaid, and ${rupees(due)} was charged for the year. ${rupees(waived)} was waived with approval, and ${rupees(paid)} was paid in. The town’s list of unpaid tax on 31 March adds up to ${rupees(should - gap)}.\n- **A grant for a school.** The State gave ${rupees(grant)}, and it earned interest of ${rupees(interest)}, which by the terms is added to it. Work done on the school is ${rupees(works)}. Another ${rupees(ahead)} was paid to the builder in advance. By the terms, only work done counts as use.`,
    parts: [
      {
        ask: 'How much tax is not accounted for, and what may be the reasons?',
        title: 'Property tax',
        points: [
          point('Gap', `${rupees(old)} + ${rupees(due)} − ${rupees(waived)} − ${rupees(paid)} = ${rupees(should)} should be unpaid. ${rupees(should)} − ${rupees(should - gap)} on the list = ${rupees(gap)}.`, `should be ${rupees(should)}, so ${rupees(gap)} is open`),
          point('Reasons', 'a collector kept money that owners had paid, names were left off the list, or tax was dropped without approval.', 'two reasons that fit'),
        ],
      },
      { ask: 'What amount of the grant, with interest, has to be shown as unspent?', title: 'The grant', points: [point('Unspent', `${rupees(grant)} + ${rupees(interest)} − ${rupees(works)} = ${rupees(open)}. The advance of ${rupees(ahead)} is not yet use, as the work has not been done.`, `${rupees(open)}, with the advance not counted as use`)] },
      { ask: 'Which kind of public audit deals with each fact above all? Give the reason.', items: c.items, title: 'Kinds of public audit', points: c.points },
      { ask: end.ask, title: end.title, points: [end.point] },
    ],
    conventions: ['For a performance audit, name the aim that was missed: economy, efficiency or effectiveness.'],
    watch: ['Work out what should be unpaid before you look at the list.', 'Money paid in advance is not yet money used, if the terms count only work done.', 'Half of each mark in part (c) is for the kind and half for the reason.'],
  });
}
function checkTown(s: DeskSheet): boolean {
  const [old, due, waived, paid, list, grant, interest, works] = amounts(s.prompt.text) as [number, number, number, number, number, number, number, number];
  const lines = linesOf(s);
  return amounts(lines[0]!).at(-1) === old + due - (waived + paid + list) && amounts(lines[2]!)[3] === grant - works + interest && casesFit(s, lines.slice(3), PUBLIC);
}

// ---------------------------------------------------------------- d4 a short note on local bodies

const AIMS: readonly Point[] = [
  point('Accounts', 'the auditor finds out whether the yearly accounts are complete and free from material misstatement.'),
  point('Rules', 'the auditor tests whether laws, rules, the budget and sanctions were kept.'),
  point('Income', 'the auditor looks for taxes, fees and rents that were due and not claimed.'),
  point('Value for money', 'the auditor asks whether spending was wise and whether schemes reached their aims.'),
  point('Fraud', 'the auditor looks for signs of fraud and for weak controls that would allow it.'),
];
const AREAS: readonly Case[] = [
  { text: 'Property tax', point: point('Property tax', 'the auditor compares the list of buildings, permits or aerial pictures with the bills, and tests what is unpaid and what was waived.', 'buildings against bills; unpaid tax; waivers') },
  { text: 'Grants from the State', point: point('Grants', 'the auditor compares the letter of sanction with the bank and the bills, and tests whether the certificate on the use is true.', 'sanction, use, unspent part, certificate') },
  { text: 'Building works', point: point('Building works', 'the auditor examines the tender and the contract, compares the bills with the measurement book, and looks at the work on the site.', 'tender, measurement book, visit') },
  { text: 'Wages of casual labourers', point: point('Casual labourers', 'the auditor compares attendance sheets with bank accounts and addresses, and visits the site without notice.', 'sheets against bank accounts, and a visit') },
  { text: 'Shops and land let by the body', point: point('Shops and land', 'the auditor compares the register of property and the leases with the rent received, and asks why old rents were never raised.', 'register and leases against rent') },
  { text: 'Stores such as lamps, pipes and medicines', point: point('Stores', 'the auditor counts some items, compares the issues with requests and with their use, and asks about losses.', 'count, requests, losses') },
];
const NOTES: readonly { ask: string; title: string; points: readonly Point[] }[] = [
  { ask: 'Distinguish the audit of regularity from the audit of propriety.', title: 'Two kinds of audit', points: [point('Regularity', 'this audit asks whether laws, rules and sanctions were kept.', 'regularity: rules kept'), point('Propriety', 'this audit goes further and asks whether the spending was wise and free of private benefit, even if each rule was kept.', 'propriety: wise, no private benefit')] },
  { ask: 'Name the three levels of urban local bodies and the area that each of them serves, and say which Amendment gave them their place in the Constitution.', title: 'Urban local bodies', points: [point('Levels', 'a Nagar Panchayat serves an area that is changing from village to town, a Municipal Council a smaller town, and a Municipal Corporation a large city.', 'three levels with their areas'), point('Amendment', 'the 74th Amendment gave the municipalities their place, while the 73rd did so for the panchayats.', 'the 74th Amendment')] },
  { ask: 'Who audits the local bodies, and what part does the Comptroller and Auditor General play?', title: 'Who audits', points: [point('Auditor', 'the law of the State decides. In most States the local fund auditor audits, and in some States an officer of the Comptroller and Auditor General does so.', 'law of the State; local fund auditor'), point('Comptroller and Auditor General', 'this office gives technical guidance and support in many States, and may audit bodies that live on grants or loans.', 'guidance, and audit of bodies that live on grants')] },
];

function buildNote(rng: Rng): DeskSheet {
  const c = cases(rng.shuffle(AREAS).slice(0, 3));
  const note = rng.pick(NOTES);
  return sheet({
    parts: [
      { ask: 'State four aims of the audit of a local body.', title: 'Aims', points: rng.shuffle(AIMS).slice(0, 4).map(half) },
      { ask: 'What does the auditor of a local body examine in each of these areas?', items: c.items, title: 'Three areas', points: c.points },
      { ask: note.ask, title: note.title, points: note.points },
    ],
    watch: ['Set the note out under headings: aims, areas, who audits.', 'Name a record outside the office wherever you can: the site, the bank, a list of buildings.', 'A local body is no company, so the law of the State comes before the Companies Act.'],
  });
}
const checkNote = (s: DeskSheet): boolean => casesFit(s, linesOf(s).slice(4), AREAS);

export const societyUnit = theoryUnit('U22', 1, 'Theory: a society, its auditor and three facts', 'Who audits under which Act, four special points, and three findings', buildSociety, checkSociety);
export const surplusUnit = theoryUnit('U22', 2, 'Overdue loans and the surplus of a society', 'Provision by age, corrected profit, reserves, and one question on the audit', buildSurplus, checkSurplus);
export const townUnit = theoryUnit('U22', 3, 'A town: tax, a grant and kinds of public audit', 'Tax not accounted for, the unspent grant, and three facts to be placed', buildTown, checkTown);
export const noteUnit = theoryUnit('U22', 4, 'Theory: a short note on the audit of local bodies', 'Four aims, three areas to be examined, and one question on who audits or how', buildNote, checkNote);
