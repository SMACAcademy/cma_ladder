/** U08.d1 and U08.d2: four short cases on section 141 with theory, and the ceiling on audits of a firm with a table. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Part } from './U01.kit';
import { caseUnit, kase, LAW, type Case } from './U08.kit';

// ---------------------------------------------------------------- d1

/** Four drawers, one case from each, so that a sheet never asks the same clause twice. */
const DRAWERS: readonly (readonly Case[])[] = [
  [
    kase('Leela’s brother is the chief financial officer of the company.', 'not eligible', 'A brother is a relative, and a chief financial officer is a key managerial person.', 'relative who is a key managerial person'),
    kase('Leela’s daughter is a laboratory assistant in the company.', 'eligible', 'A relative is a bar only as a director or key managerial person.', 'relative without a high post'),
    kase('Leela’s partner in the audit firm is also a director of the company.', 'not eligible', 'The partner of an officer is barred like the officer.', 'partner of an officer'),
    kase('Leela works part-time in the accounts office of the company.', 'not eligible', 'Every employee of the company is barred, whatever the hours.', 'employee of the company'),
  ],
  [
    kase('Leela holds 10 equity shares of ₹ 10 each in the company.', 'not eligible', 'An auditor may hold no security of the company. The limit of ₹ 1 lakh is for relatives.', 'own shares, without any limit'),
    kase('Leela’s spouse holds shares of the company with a face value of ₹ 95,000 and a market value of ₹ 4,00,000.', 'eligible', 'A relative may hold securities with a face value of up to ₹ 1 lakh. The market value is not looked at.', 'relative’s shares at face value'),
    kase('Leela’s partner holds one debenture of the company.', 'not eligible', 'A debenture is a security, and a partner may hold none.', 'partner’s debenture'),
    kase('Leela’s sister holds shares of the company with a face value of ₹ 1,60,000.', 'not eligible', 'The holding of a relative is above ₹ 1 lakh at face value.', 'relative’s shares above the limit'),
  ],
  [
    kase('Leela owes the company ₹ 4,50,000 for goods bought on credit.', 'eligible', 'Only a debt of more than ₹ 5 lakh is a bar.', 'debt within ₹ 5 lakh'),
    kase('Leela’s son owes the company ₹ 6,00,000 for goods bought on credit.', 'not eligible', 'The debt of a relative counts, and it is above ₹ 5 lakh.', 'relative’s debt above ₹ 5 lakh'),
    kase('Leela has guaranteed ₹ 2,00,000 for what a dealer owes to the company.', 'not eligible', 'For a guarantee the limit is ₹ 1 lakh.', 'guarantee above ₹ 1 lakh'),
    kase('Leela’s partner has guaranteed ₹ 75,000 for what a dealer owes to the company.', 'eligible', 'A guarantee is a bar only above ₹ 1 lakh.', 'guarantee within ₹ 1 lakh'),
  ],
  [
    kase('Leela’s firm keeps the books of the company’s subsidiary.', 'not eligible', 'Section 144 names book keeping, and it extends the bar to a subsidiary.', 'barred service to a subsidiary'),
    kase('Leela buys goods in the company’s shop now and then, at the normal price.', 'eligible', 'The rules leave out purchases as an ordinary customer at the usual price.', 'ordinary customer at the usual price'),
    kase('Leela is a full-time manager in a bank that has no link with the company.', 'not eligible', 'Full-time employment elsewhere is a bar in itself.', 'full-time employment elsewhere'),
    kase('Six years ago a court convicted Leela of cheating a customer.', 'not eligible', 'After a conviction for an offence involving fraud, ten years have to pass.', 'conviction for fraud less than ten years ago'),
    kase('Leela and the company run a warehouse together and share the profit.', 'not eligible', 'It is a business relationship with the company, and no exception covers it.', 'business relationship'),
  ],
];
const THEORY: readonly Part[] = [
  {
    ask: 'Who is qualified to be appointed as auditor of a company? Deal with individuals, with firms and with companies.',
    title: 'Who is qualified',
    points: [
      point('Individual', 'only a chartered accountant with a valid certificate of practice.', 'individual: chartered accountant in practice'),
      point('Firm', 'it may be appointed by its name if the majority of its partners practising in India are chartered accountants in practice. Only these partners may act and sign.', 'firm: majority of the partners practising in India, and who signs'),
      point('Company', 'a body corporate cannot be an auditor. The only exception is a limited liability partnership.', 'body corporate barred, except an LLP'),
    ],
  },
  {
    ask: 'An auditor becomes disqualified in the middle of the term. What follows, who acts next, and in which case do the rules give extra time?',
    title: 'Disqualified later',
    points: [
      point('Office', 'the auditor vacates the office at once. No resolution is needed.', 'the auditor vacates the office'),
      point('Vacancy', 'it counts as a casual vacancy. If the CAG does not appoint the auditor, the board fills it within 30 days.', 'casual vacancy, filled by the board within 30 days'),
      point('Extra time', 'if a relative acquires securities above the limit, the auditor has 60 days for corrective action.', '60 days when a relative acquires too many securities'),
    ],
  },
  {
    ask: 'Name six services that section 144 forbids to the auditor of a company.',
    title: 'Barred services',
    points: [
      point('Books and audit', 'accounting and book keeping, and internal audit.', 'book keeping; internal audit'),
      point('Systems and actuary', 'design and set-up of a financial information system, and actuarial services.', 'financial information system; actuarial services'),
      point('Finance and management', 'investment advice or investment banking, and management services. Outsourced financial services are barred too.', 'two of: investment advice, investment banking, outsourced financial services, management'),
    ],
  },
];

// ---------------------------------------------------------------- d2

const NAMES = [['Asha', 'Bimal', 'Chitra'], ['Dinesh', 'Farida', 'Gopal'], ['Harpreet', 'Imran', 'Jaya'], ['Kiran', 'Mohan', 'Nandini']] as const;
function buildCeiling(rng: Rng): DeskSheet | null {
  const names = rng.pick(NAMES);
  const pub = [rng.int(8, 15), rng.int(5, 12), rng.int(2, 6)];
  const large = [rng.int(1, 4), rng.int(1, 5), 0];
  const mid = [rng.int(2, 9), rng.int(1, 8), rng.int(1, 5)];
  const opc = [rng.int(0, 4), rng.int(1, 6), rng.int(1, 4)];
  const count = pub.map((p, i) => p + (large[i] ?? 0));
  const room = (20 - (count[0] ?? 0)) + (20 - (count[1] ?? 0));
  const offer = room + rng.pick([-3, -2, -1, 1, 2, 3]);
  if (room < 4 || offer < 2) return null;
  const fits = offer <= room;
  const cells = (xs: readonly number[]) => xs.map(String);
  return sheet({
    story: `The firm ${names[0]} and Partners has three partners, all chartered accountants in practice at the start of the year. The table shows the company audits that each of them holds. On 1 October, ${names[2]} takes up full-time employment in a bank but stays a partner. The firm is then offered the audits of ${offer} listed companies.`,
    tables: [{ caption: 'Company audits held', head: ['Kind of company', ...names], rows: [['Public companies', ...cells(pub)], ['Private, paid-up capital ₹ 100 crore or more', ...cells(large)], ['Private, paid-up capital below ₹ 100 crore', ...cells(mid)], ['One person companies', ...cells(opc)]] }],
    parts: [
      { ask: 'State the ceiling on company audits, and name the four kinds of company that are not counted.', title: 'The ceiling', points: [point('Ceiling', 'one person may hold at most 20 company audits at a time, as an individual and as a partner together.', 'at most 20 for each person'), point('Not counted', 'small companies, dormant companies, one person companies, and private companies with paid-up capital below ₹ 100 crore that have filed their accounts and returns.', 'the four kinds that are not counted')] },
      { ask: `Work out how many more counted audits ${names[0]} and ${names[1]} can take.`, title: 'Room of two partners', points: [0, 1].map((i) => point(names[i as 0], `${pub[i]} + ${large[i]} = ${count[i]} audits count, so the room is 20 − ${count[i]} = ${20 - (count[i] ?? 0)}.`, `${names[i as 0]}: ${count[i]} count, room for ${20 - (count[i] ?? 0)}`)) },
      { ask: `How does the new post of ${names[2]} change the position of the firm?`, title: `The post of ${names[2]}`, points: [point('Bar', `a person in full-time employment elsewhere is not eligible. ${names[2]} adds no room, and the audits held by ${names[2]} have to be given up or taken over by the others.`, 'full-time employment is a bar, so this partner adds no room')] },
      { ask: `Can the firm accept all ${offer} listed companies, if ${names[2]}’s own audits go to other firms?`, title: 'The offer', points: [point('Room of the firm', `${20 - (count[0] ?? 0)} + ${20 - (count[1] ?? 0)} = ${room}.`, `room of the firm: ${room}`), point('Decision', fits ? `yes, all ${offer} listed companies fit into the room of ${room}.` : `no, only ${room} of the ${offer} listed companies fit. The rest has to be refused.`, fits ? `all ${offer} can be accepted` : `only ${room} of ${offer} can be accepted`)] },
    ],
    conventions: [LAW, 'All the private companies have filed their accounts and annual returns on time.'],
    watch: ['Public companies count, however small they are.', 'The ceiling belongs to each partner. The firm has the sum of its eligible partners.', 'Say first which rows of the table count, and only then add.'],
  });
}
const buildCeilingSure = (rng: Rng): DeskSheet => { for (;;) { const s = buildCeiling(rng); if (s) return s; } };
function checkCeiling(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const n = (r: number, c: number) => Number(rows[r]?.[c]);
  const room = 40 - n(0, 1) - n(1, 1) - n(0, 2) - n(1, 2);
  const offer = Number(/audits of (\d+) listed/.exec(s.prompt.text)?.[1]);
  const last = s.answer[3]?.text ?? '';
  return last.includes(`= ${room}.`) && last.includes(offer <= room ? `yes, all ${offer}` : `no, only ${room} of the ${offer}`);
}

export const casesUnit = caseUnit('U08', 1, 'Cases: can this auditor be appointed?', 'Four short cases on section 141 with the rule for each, and one question of theory', {
  story: (company) => `${company}, a public company, wants to appoint Leela, a chartered accountant in practice, as its auditor. Take each case by itself.`,
  ask: 'Can Leela be appointed? Give the rule in each case.',
  title: 'The four cases',
  drawers: DRAWERS,
  theory: THEORY,
  watch: ['The decision without the rule earns only a part of the mark.', 'Keep the three limits apart: **₹ 1 lakh** face value for a relative, **₹ 5 lakh** for debts, **₹ 1 lakh** for guarantees.', 'For the auditor and a partner, a single share is a bar.'],
});
export const ceilingUnit = theoryUnit('U08', 2, 'Cases: the ceiling on company audits', 'Which audits count, the room of each partner, a partner with a job elsewhere, and an offer to decide', buildCeilingSure, checkCeiling);
