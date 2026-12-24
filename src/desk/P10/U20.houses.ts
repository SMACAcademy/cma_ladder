/** U20.d1 to U20.d3: a school, a hospital and a hotel. Each asks for a small sum from an independent record, and for what the auditor does about cases of the same house. */
import { rupees } from '@/generators/C/costing.shared';
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Point } from './U01.kit';

const count = (n: number) => n.toLocaleString('en-IN');
const half = (p: Point): Point => ({ ...p, marks: 0.5 });
const amounts = (t: string) => [...t.matchAll(/₹ ([\d,]*\d)/g)].map((m) => Number(m[1]!.replace(/,/g, '')));
const counts = (t: string | undefined) => Number((t ?? '').replace(/[^\d]/g, ''));
/** The numbered lines of an answer, from all its parts. */
const linesOf = (s: DeskSheet) => s.answer.flatMap((a) => a.text.split('\n')).filter((l) => /^\d\. /.test(l));

interface Case { text: string; point: Point }
const cases = (list: readonly Case[]) => ({ items: list.map((c) => c.text), points: list.map((c, i) => ({ ...c.point, head: `(${['i', 'ii', 'iii'][i]}) ${c.point.head}` })) });

// ---------------------------------------------------------------- d1 school

const SCHOOL: readonly Case[] = [
  { text: 'Caution money of ₹ 3 lakh, paid by new pupils, was booked as income.', point: point('Caution money', 'it is a liability, as it goes back when the pupil leaves and all dues are paid. The auditor asks for a correction.', 'caution money is a liability') },
  { text: 'A State grant for a laboratory was partly used to pay salaries.', point: point('Tied grant', 'the grant may be used only for the laboratory. The auditor reads the letter of sanction and reports the other use.', 'grant used for another purpose, to be reported') },
  { text: 'Fees of ₹ 5 lakh for the next school year came in during March and are shown as income.', point: point('Fees in advance', 'they are a liability on 31 March, as the lessons are still to be given.', 'advance fees are a liability') },
  { text: 'An old pupil gave ₹ 4 lakh, whose interest shall pay a yearly prize. The school spent the ₹ 4 lakh on furniture.', point: point('Prize fund', 'only the interest may be spent, and only on the prize. The money has to be put back and invested apart.', 'only the interest may be used, for the prize') },
  { text: 'The billing clerk reduced the fees of six pupils. The rules reserve this to the principal.', point: point('Concessions', 'they were given without power. The auditor asks for the principal’s decision, and tests whether the six parents paid the full fee.', 'concessions without power') },
  { text: 'Two teachers on the pay sheet have no appointment letter and are missing in the attendance register.', point: point('Names on the pay sheet', 'they may be invented. The auditor traces to whom the salary was paid and reports the matter to the governing body.', 'invented names; trace the payment') },
];

function buildSchool(rng: Rng): DeskSheet {
  const groups = [['Classes 1 to 5', 10 * rng.int(20, 45), 100 * rng.int(10, 18)], ['Classes 6 to 10', 10 * rng.int(15, 35), 100 * rng.int(19, 28)]] as const;
  const free = rng.int(5, 15);
  const gross = groups.reduce((t, [, p, f]) => t + p * f * 12, 0);
  const less = free * groups[1][2] * 12;
  const due = gross - less;
  const arrears = 1000 * rng.int(60, 150);
  const gap = arrears + 1000 * rng.int(20, 90);
  const booked = due - gap;
  const picked = rng.shuffle(SCHOOL).slice(0, 3);
  const c = cases(picked);
  return sheet({
    story: `${rng.pick(['Bakul Vidyalaya', 'Neem Tree School', 'Sarvodaya High School', 'Ashoka Kanya Vidyalaya'])} books its fees **when they are received**. The roll was the same all year. The principal freed ${free} pupils of Classes 6 to 10 from all fees, as the rules allow. The fee ledger shows fees received for this year of ${rupees(booked)}. A list of fees still owed, tested by the auditor with letters to parents, adds up to ${rupees(arrears)}.`,
    tables: [{ caption: 'Pupils and fees', head: ['Group', 'Pupils on the roll', 'Fee for a month'], rows: groups.map(([g, p, f]) => [g, count(p), rupees(f)]) }],
    parts: [
      {
        ask: 'How much should the fees of the year be, and which part of the gap stays without a reason?',
        title: 'Fees expected and received',
        points: [
          point('Fees of all pupils', `${groups.map(([, p, f]) => `${count(p)} × 12 × ${rupees(f)} = ${rupees(p * f * 12)}`).join(', and ')}. Together ${rupees(gross)}.`, `pupils × 12 × fee for both groups, ${rupees(gross)}`),
          point('Less freed pupils', `${free} × 12 × ${rupees(groups[1][2])} = ${rupees(less)}. Fees expected: ${rupees(due)}.`, `less the freed pupils: ${rupees(due)}`),
          point('Gap without a reason', `${rupees(due)} − ${rupees(booked)} − ${rupees(arrears)} still owed = ${rupees(due - booked - arrears)}.`, `less received and still owed: ${rupees(due - booked - arrears)}`),
        ],
      },
      { ask: 'What does the auditor do about the part of the gap that has no reason?', title: 'The open gap', points: [point('Next step', 'the auditor compares the roll with the ledger pupil by pupil, looks at the counterfoils of the receipts, and asks some parents what they paid. What stays open is reported to the governing body.', 'from the roll to the ledger by name, receipts, parents, report')] },
      { ask: 'State what is wrong in each case, and what should follow.', items: c.items, title: 'Three cases', points: c.points },
    ],
    watch: ['Start from the roll. A fee that nobody recorded cannot be found in the ledger.', 'Take off only concessions that a person with power has approved.', 'For each receipt ask: has it been earned, is it tied, or does it go back?'],
  });
}
function checkSchool(s: DeskSheet): boolean {
  const rows = s.prompt.tables?.[0]?.rows ?? [];
  const [booked, owed] = amounts(s.prompt.text) as [number, number];
  const free = Number(/freed (\d+) pupils/.exec(s.prompt.text)?.[1]);
  const yearly = rows.map((r) => [counts(r[1]), counts(r[2]) * 12] as const);
  const due = yearly[0]![0] * yearly[0]![1] + (yearly[1]![0] - free) * yearly[1]![1];
  const lines = linesOf(s);
  return amounts(lines[1]!).at(-1) === due && amounts(lines[2]!).at(-1) === due - booked - owed && casesFit(s, lines.slice(4), SCHOOL);
}
/** Each case of the question is answered in its own line with the point that belongs to it. */
function casesFit(s: DeskSheet, lines: readonly string[], bank: readonly Case[]): boolean {
  const asked = [...s.prompt.text.matchAll(/^\((i|ii|iii)\) (.+)$/gm)].map((m) => m[2]!);
  return asked.length >= 2 && asked.every((t, i) => { const c = bank.find((x) => x.text === t); return c !== undefined && (lines[i] ?? '').includes(c.point.head); });
}

// ---------------------------------------------------------------- d2 hospital

const HOSPITAL: readonly Case[] = [
  { text: 'The nurses’ register shows 9 patients who went home without a bill.', point: point('Patients without a bill', 'the auditor finds out who they were and whether free treatment was approved. If it was not, income is missing.', 'who were they, and was free treatment approved?') },
  { text: 'Medicines worth ₹ 4 lakh in the store have passed their date. They stand in the stock at cost.', point: point('Medicines out of date', 'they have no value and are written off. The auditor asks why so much was bought or left unused.', 'written off, and the reason') },
  { text: 'A scanner was bought from the dearest of three bidders. The file gives no reason.', point: point('Purchase of the scanner', 'the auditor asks for a comparison of the offers and for the approval. The dearest offer may be right, but the reason has to be on file.', 'comparison of offers and approval') },
  { text: 'A legacy for the children’s ward is shown as income of the year.', point: point('Legacy', 'it is tied to the children’s ward and is shown in a fund for this purpose until it is used.', 'fund for the named purpose') },
  { text: 'Advances of patients who were still on the wards on 31 March are shown as income.', point: point('Advances of patients', 'income is the treatment given up to that day. The advances are set against it, and what is more than that is a liability.', 'treatment given is income; advances are set off') },
  { text: 'A new operating theatre was charged to repairs.', point: point('Operating theatre', 'it is an asset that serves for years. Only the depreciation belongs to the expenses of the year.', 'an asset, not a repair') },
];

function buildHospital(rng: Rng): DeskSheet {
  const fee = 1000 * rng.int(12, 30);
  const share = rng.pick([40, 50, 60]);
  const done = rng.int(30, 60);
  const paidFor = done + rng.int(3, 9);
  const one = (fee * share) / 100;
  const [open, bought, wards, close] = [10_000 * rng.int(20, 50), 10_000 * rng.int(180, 350), 10_000 * rng.int(15, 50), 10_000 * rng.int(20, 50)];
  const rate = rng.pick([20, 25, 30, 40]);
  const cost = open + bought - wards - close;
  const sales = (cost * (100 + rate)) / 100;
  const gap = 1000 * rng.int(25, 90);
  const c = cases(rng.shuffle(HOSPITAL).slice(0, 3));
  return sheet({
    story: `The auditor of ${rng.pick(['Sanjivani Hospital', 'Lakeside Mission Hospital', 'Jeevan Rekha Hospital', 'Karuna Hospital'])} looks at two areas.\n- **A visiting surgeon** gets ${share}% of the fee of ${rupees(fee)} for each operation. In the year the hospital paid out ${rupees(paidFor * one)}. The register of the operating theatre lists ${done} operations by this surgeon.\n- **The pharmacy** sells to patients at cost plus ${rate}%. At cost, it had medicines of ${rupees(open)} at the start of the year and bought ${rupees(bought)}. It gave ${rupees(wards)} to the wards, which is not a sale, and held ${rupees(close)} at the end. Its books show sales of ${rupees(sales - gap)}.`,
    parts: [
      { ask: 'Was the surgeon paid the right amount?', title: 'The surgeon’s share', points: [point('Payment', `the share for one operation is ${rupees(fee)} × ${share}% = ${rupees(one)}, and for ${done} operations ${rupees(done * one)}. ${rupees(paidFor * one)} − ${rupees(done * one)} = ${rupees((paidFor - done) * one)} was paid too much.`, `${done} × ${rupees(one)}, so ${rupees((paidFor - done) * one)} too much`)] },
      {
        ask: 'By how much do the sales of the pharmacy fall short, and what could be the reasons?',
        title: 'The pharmacy',
        points: [
          point('Cost of the sales', `${rupees(open)} + ${rupees(bought)} − ${rupees(wards)} − ${rupees(close)} = ${rupees(cost)}.`, `cost of what was sold, ${rupees(cost)}`),
          point('Sales missing', `${rupees(cost)} × ${100 + rate}% = ${rupees(sales)}. ${rupees(sales)} − ${rupees(sales - gap)} = ${rupees(gap)}.`, `expected ${rupees(sales)}, short by ${rupees(gap)}`),
          point('Reasons', 'sales without a bill, theft, breakage or old medicines that nobody wrote down, or a wrong count of the stock.', 'two reasons that fit'),
        ],
      },
      { ask: 'State what the auditor asks or does in each case.', items: c.items, title: 'Three cases', points: c.points },
    ],
    watch: ['The number of operations comes from the theatre, not from the surgeon’s bill.', 'Take the issues to the wards off before you add the profit.', 'A gap is a question, not yet a proof of fraud.'],
  });
}
function checkHospital(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const [fee, paid, open, bought, wards, close, booked] = amounts(t) as [number, number, number, number, number, number, number];
  const [share, done, rate] = [/gets (\d+)%/, /lists (\d+) operations/, /cost plus (\d+)%/].map((re) => Number(re.exec(t)?.[1])) as [number, number, number];
  const lines = linesOf(s);
  const sales = ((open + bought - wards - close) * (100 + rate)) / 100;
  return amounts(lines[0]!).at(-1) === paid - (done * fee * share) / 100 && amounts(lines[2]!).at(-1) === sales - booked && casesFit(s, lines.slice(4), HOSPITAL);
}

// ---------------------------------------------------------------- d3 hotel

const HOTEL: readonly Case[] = [
  { text: 'The laundry changed linen on 11 days in a room that the front office shows as empty.', point: point('Room shown as empty', 'the room may have been let without an entry. The auditor compares the housekeeping and laundry records with the bills for other rooms as well.', 'a room let without an entry') },
  { text: 'The wage sheet for casual workers lists more names on a quiet Monday than on a full Saturday.', point: point('Casual workers', 'some names may be invented. The auditor compares the sheet with the daily list of each department and the record at the gate.', 'invented names; daily list and gate record') },
  { text: 'A banquet was billed for 200 guests. The host signed for 236 plates.', point: point('Banquet', 'by the contract, further plates are charged as a rule, so 36 plates may be missing in the bill. The auditor reads the contract.', '36 plates not billed; see the contract') },
  { text: 'Advances for rooms in May are shown as income in the accounts to 31 March.', point: point('Advances for rooms', 'they are a liability until the guests have stayed.', 'a liability until the stay') },
  { text: 'Food cost rose from 30% to 38% of sales, with the same prices on the menu and in the market.', point: point('Food cost', 'dishes without a bill, waste or theft are likely. The auditor compares the order slips of the kitchen with the bills.', 'order slips against bills') },
];
const CONTROLS: readonly Point[] = [
  point('Discounts', 'a limit for the front office, and approval by the manager above it.'),
  point('Free nights', 'each one is approved in writing, with the reason.'),
  point('Bills', 'they are numbered, and missing numbers are followed up.'),
  point('Occupancy', 'the housekeeping report is compared with the room bills every day by somebody outside the front office.'),
  point('Shifts', 'the cash is counted and handed over with a signature at each change of shift.'),
  point('Extras', 'slips from the restaurant, the bar and the telephone reach the guest’s bill at once.'),
];

function buildHotel(rng: Rng): DeskSheet {
  const days = rng.pick([30, 31]);
  const kinds = [['Standard', 10 * rng.int(3, 8), rng.pick([60, 70, 80]), 100 * rng.int(20, 34)], ['Deluxe', 10 * rng.int(2, 4), rng.pick([40, 50, 60]), 100 * rng.int(40, 70)]] as const;
  const nights = kinds.map(([, n, share]) => (n * days * share) / 100);
  const [corp, off, free] = [10 * rng.int(8, 25), rng.pick([10, 20, 25]), rng.int(5, 15)];
  const gross = nights[0]! * kinds[0][3] + nights[1]! * kinds[1][3];
  const less = (corp * kinds[0][3] * off) / 100 + free * kinds[1][3];
  const gap = 100 * rng.int(300, 1500);
  const c = cases(rng.shuffle(HOTEL).slice(0, 2));
  const due = gross - less;
  return sheet({
    story: `The table shows one month of ${days} days in ${rng.pick(['Hotel Rajhans', 'Hotel Blue Lotus', 'Hotel Pine Court', 'Hotel Sagar Kinara'])}, from the reports of the housekeeping. Companies used ${corp} of the standard nights at a discount of ${off}%. The manager approved ${free} free nights in deluxe rooms. The books show room income of ${rupees(due - gap)}.`,
    tables: [{ caption: 'Rooms', head: ['Kind of room', 'Rooms', 'Occupied', 'Rate for a night'], rows: kinds.map(([k, n, sh, r]) => [k, String(n), `${sh}%`, rupees(r)]) }],
    parts: [
      {
        ask: 'What room income should the month show, and how much is missing in the books?',
        title: 'Room income',
        points: [
          point('At full rate', `${kinds.map(([, n, sh, r], i) => `${n} × ${days} × ${sh}% = ${count(nights[i]!)} nights × ${rupees(r)} = ${rupees(nights[i]! * r)}`).join('; ')}. Together ${rupees(gross)}.`, `nights × rate for both kinds, ${rupees(gross)}`),
          point('Less discount and free nights', `${corp} × ${rupees(kinds[0][3])} × ${off}% = ${rupees((corp * kinds[0][3] * off) / 100)}, and ${free} × ${rupees(kinds[1][3])} = ${rupees(free * kinds[1][3])}. Income expected: ${rupees(due)}.`, `both deductions taken off, ${rupees(due)}`),
          point('Missing in the books', `${rupees(due)} − ${rupees(due - gap)} = ${rupees(gap)}.`, `less the books: ${rupees(gap)}`),
        ],
      },
      { ask: 'State four controls over the room income that the auditor would like to find.', title: 'Controls', points: rng.shuffle(CONTROLS).slice(0, 4).map(half), after: 'Any other control that protects the room income earns the mark too.' },
      { ask: 'What does each fact suggest, and what follows?', items: c.items, title: 'Two facts', points: c.points },
    ],
    conventions: ['Ignore GST.'],
    watch: ['First the nights, then the money. Keep the two kinds of room apart.', 'Take off only discounts and free nights that were approved.', 'Use the record of people who do not touch the money.'],
  });
}
function checkHotel(s: DeskSheet): boolean {
  const t = s.prompt.text;
  const [days, corp, off, free] = [/month of (\d+) days/, /used (\d+) of the/, /discount of (\d+)%/, /approved (\d+) free/].map((re) => Number(re.exec(t)?.[1])) as [number, number, number, number];
  const [std, deluxe] = (s.prompt.tables?.[0]?.rows ?? []).map((r) => r.slice(1).map(counts)) as [number[], number[]];
  const nightsOf = (r: number[]) => (r[0]! * r[1]! * days) / 100;
  const due = (nightsOf(std) - corp) * std[2]! + (corp * std[2]! * (100 - off)) / 100 + (nightsOf(deluxe) - free) * deluxe[2]!;
  const lines = linesOf(s);
  return amounts(lines[1]!).at(-1) === due && amounts(lines[2]!).at(-1) === due - amounts(t)[0]! && casesFit(s, lines.slice(7), HOTEL);
}

export const schoolUnit = theoryUnit('U20', 1, 'A school: fees from the roll, and three cases', 'Fees expected and received, the open gap, and three receipts or payments', buildSchool, checkSchool);
export const hospitalUnit = theoryUnit('U20', 2, 'A hospital: surgeon, pharmacy and three cases', 'A share paid too high, sales missing in the pharmacy, and what the auditor asks', buildHospital, checkHospital);
export const hotelUnit = theoryUnit('U20', 3, 'A hotel: room income, controls and two facts', 'Income from occupancy, controls of the front office, and two signs of trouble', buildHotel, checkHotel);
