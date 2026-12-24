/** U20.d4: an audit programme for one kind of house, as a list of steps by area, after the papers that every such audit begins with. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { point, sheet, theoryUnit, type Point } from './U01.kit';

const half = (p: Point): Point => ({ ...p, marks: 0.5 });
const ROMAN = ['i', 'ii', 'iii', 'iv'] as const;

const START: readonly Point[] = [
  point('Constitution', 'the auditor reads the deed, the rules or the memorandum: what is the house for, who decides, and who appoints the auditor?'),
  point('Appointment', 'the auditor sees that the appointment is in order, and settles the scope of the work in writing.'),
  point('Minutes', 'the auditor reads the minutes for decisions on prices, concessions, large purchases and loans.'),
  point('Internal control', 'the auditor finds out who receives money, who records it and who approves, and tests where the system is weak.'),
  point('Budget and last year', 'the auditor compares the figures with the budget and with the year before, and asks for reasons of large gaps.'),
  point('Last report', 'the auditor reads the report of the year before and asks what has been done about its points.'),
];

interface Area { text: string; step: string; guide: string }
interface House { name: string; areas: readonly Area[]; last: { ask: string; title: string; point: Point } }
export const HOUSES: readonly House[] = [
  {
    name: 'a college with a hostel, run by a trust',
    areas: [
      { text: 'Tuition fees', step: 'the auditor works out pupils on the roll × fee, takes off approved concessions, and compares the result with the ledger and the counterfoils.', guide: 'roll × fee, concessions, ledger' },
      { text: 'Hostel charges', step: 'the auditor compares the warden’s list and the register of meals with the hostel fees, and tests that dues are settled when a student leaves.', guide: 'warden’s list and meals against fees' },
      { text: 'Fines for late payment', step: 'the auditor picks fees that came in after the last date, works out the fine, and asks who approved each waiver.', guide: 'late payments, fine, waiver' },
      { text: 'Caution deposits', step: 'the auditor agrees the liability with the number of students, and tests refunds with the student’s receipt and the clearance of dues.', guide: 'liability by number of students, refunds' },
      { text: 'Grants from the State', step: 'the auditor compares the letter of sanction with the bank statement, and tests that the money was used only for its purpose.', guide: 'sanction, bank, use' },
      { text: 'Salaries', step: 'the auditor compares the pay sheet with appointment letters, attendance and bank accounts, and sees that tax and provident fund were paid over in time.', guide: 'appointments, attendance, tax and provident fund' },
      { text: 'Library and laboratory', step: 'the auditor tests purchases against orders and registers, watches a count, and asks for the approval of losses.', guide: 'registers, count, losses' },
    ],
    last: { ask: 'Why does the audit of the fees begin with the roll of students and not with the receipts?', title: 'Direction of the test', point: point('Reason', 'a fee that nobody recorded is missing in all books of the office, but the student still stands on the roll.', 'an unrecorded fee shows only on the roll') },
  },
  {
    name: 'a university, for its receipts from students and events',
    areas: [
      { text: 'Fees for the half-year', step: 'the auditor compares the list of students by course with the approved fees and the amounts received.', guide: 'students by course × approved fee' },
      { text: 'Higher fees of students from abroad', step: 'the auditor finds these students in the admission files, and tests that the approved higher fee was charged.', guide: 'admission files, higher fee' },
      { text: 'Hostel fees', step: 'the auditor compares the rooms in use with the payments, and follows up rooms that are shown as empty.', guide: 'rooms in use against payments' },
      { text: 'Fines after the last date', step: 'the auditor counts the days of delay in a sample of late payments, works out the fines, and asks for the approval of waivers.', guide: 'days of delay × fine, waivers' },
      { text: 'Caution deposits', step: 'the auditor tests that they are shown as a liability, and that refunds went to the right student after dues were taken off.', guide: 'liability, refunds after dues' },
      { text: 'Conferences with guests from outside', step: 'the auditor compares the list of guests with the fees received, and sees that all receipts and costs passed through the university’s bank account.', guide: 'list of guests, own bank account' },
    ],
    last: { ask: 'Fees for the next half-year came in during March. How are they shown on 31 March?', title: 'Fees in advance', point: point('Liability', 'they are shown as fees received in advance, since the lessons are still to be given.', 'a liability until the lessons are given') },
  },
  {
    name: 'a hospital run by a charitable society',
    areas: [
      { text: 'Bills of patients on the wards', step: 'the auditor goes from the register of admissions to the bills, and tests days, rates and charges for treatment.', guide: 'admissions to bills, rates' },
      { text: 'Free treatment and discounts', step: 'the auditor sees that each case was approved by the person whom the rules name.', guide: 'approval by the right person' },
      { text: 'Pharmacy and stores', step: 'the auditor compares purchases, issues and sales, watches a count, and looks for medicines that are out of date.', guide: 'purchases, issues, count, dates' },
      { text: 'Share of visiting doctors', step: 'the auditor takes the rate from the agreement and the number from the register of the operating theatre.', guide: 'agreement and theatre register' },
      { text: 'Gifts and legacies', step: 'the auditor compares receipts with letters of the givers, and sees that tied gifts stand in a fund of their own.', guide: 'letters, receipts, separate funds' },
      { text: 'New equipment', step: 'the auditor reads the offers and the approval, and tests that the cost stands under assets and not under repairs.', guide: 'offers, approval, asset or repair' },
    ],
    last: { ask: 'Treatment given in March was billed in April. In which year does the income belong?', title: 'Treatment not yet billed', point: point('Year', 'it belongs to the year to 31 March, since the hospital had done the work by then.', 'the year in which the treatment was given') },
  },
  {
    name: 'a hotel with a restaurant',
    areas: [
      { text: 'Room income', step: 'the auditor compares the housekeeping report with the bills, room by room for some days, and tests the rates.', guide: 'housekeeping report against bills' },
      { text: 'Discounts and free nights', step: 'the auditor looks for the manager’s approval where the limit of the front office was passed.', guide: 'approval above the limit' },
      { text: 'Food and drinks', step: 'the auditor compares order slips with bills, and works out what the food used should have brought in.', guide: 'order slips, food cost' },
      { text: 'Stores, linen and cutlery', step: 'the auditor tests issues against requests, watches a count, and asks for the approval of losses.', guide: 'requests, count, losses' },
      { text: 'Casual workers', step: 'the auditor compares the wage sheet with the daily list of the department and the record at the gate.', guide: 'daily list, gate record' },
      { text: 'Shops let in the lobby', step: 'the auditor compares the leases with the rent received and the rent still owed.', guide: 'leases against rent' },
      { text: 'Licences and taxes', step: 'the auditor asks whether all licences are in force and whether taxes on rooms and food were paid in time.', guide: 'licences in force, taxes paid' },
    ],
    last: { ask: 'How are advances for rooms shown that will be used after 31 March?', title: 'Advances', point: point('Liability', 'they are owed to the guests until they have stayed, or until the hotel may keep them after a cancellation.', 'a liability until the stay') },
  },
  {
    name: 'a restaurant with a bar',
    areas: [
      { text: 'Sales', step: 'the auditor compares numbered order slips with the bills, and the bills with cash, cards and platforms.', guide: 'slips, bills, money' },
      { text: 'Purchases of food', step: 'the auditor compares orders, notes of receipt and bills, and looks for prices above those of the market.', guide: 'orders, receipt, price' },
      { text: 'Stock of drinks', step: 'the auditor counts the bottles, compares issues with sales, and asks for the approval of breakages.', guide: 'count, issues, breakages' },
      { text: 'Orders through delivery platforms', step: 'the auditor compares the statements of the platforms with the books, and sees that their charges are shown as a cost.', guide: 'statements, charges as a cost' },
      { text: 'Wages and tips', step: 'the auditor compares the wage sheet with attendance, and tips on cards with what was paid out to the staff.', guide: 'attendance, tips passed on' },
      { text: 'Licences', step: 'the auditor asks whether the licences for food and drinks are in force, since the business may be closed without them.', guide: 'licences in force' },
    ],
    last: { ask: 'Food cost rises from 30% to 37% of sales while all prices stay the same. What does this suggest?', title: 'Food cost', point: point('Warning', 'dishes may have left the kitchen without a bill, or food was wasted or stolen.', 'unbilled dishes, waste or theft') },
  },
  {
    name: 'a travel agency',
    areas: [
      { text: 'Commission of airlines and hotels', step: 'the auditor compares the agreements with the statements of the airlines and hotels, and works out the commission again.', guide: 'agreements, statements, rate' },
      { text: 'Tours that the agency sells on its own account', step: 'the auditor compares the list of travellers with the price list, and matches income and costs of each tour.', guide: 'travellers × price, costs of the tour' },
      { text: 'Advances from travellers', step: 'the auditor sees that money for tours after the year end is shown as a liability.', guide: 'a liability until the tour' },
      { text: 'Cancellations and refunds', step: 'the auditor compares refunds with the terms, and asks whether money from the airline was passed on to the traveller.', guide: 'terms, money passed on' },
      { text: 'Debts of company customers', step: 'the auditor sorts them by age, looks at later receipts, and asks for a provision for old ones.', guide: 'age, later receipts, provision' },
      { text: 'Foreign money', step: 'the auditor asks for the licence, and compares the rates used with those of the day.', guide: 'licence, rates' },
    ],
    last: { ask: 'As an agent, the agency sold tickets for ₹ 50 lakh at a commission of 4%. What is its income?', title: 'Income of an agent', point: point('Commission', 'only ₹ 2 lakh is income, as the flight is the service of the airline.', '₹ 2 lakh, the commission alone') },
  },
  {
    name: 'a cinema hall',
    areas: [
      { text: 'Sale of tickets', step: 'the auditor compares the numbers of the tickets with the daily report and the money banked, class by class.', guide: 'numbers, daily report, bank' },
      { text: 'Unsold tickets', step: 'the auditor sees that they are counted before the show, locked up and later destroyed in the presence of two persons.', guide: 'counted, locked up, destroyed' },
      { text: 'Bookings through websites', step: 'the auditor compares the statements of the websites with the seats taken and the money received.', guide: 'statements against seats and money' },
      { text: 'Free passes', step: 'the auditor looks at the number of passes and at who approved them.', guide: 'number and approval' },
      { text: 'Share of the film distributor', step: 'the auditor reads the agreement, and works out the share from the ticket sales of each film.', guide: 'agreement × ticket sales' },
      { text: 'Advertising on the screen and food stalls', step: 'the auditor compares the contracts and leases with the income received and the income still owed.', guide: 'contracts and leases against income' },
    ],
    last: { ask: 'How can the auditor test without notice whether all visitors have paid?', title: 'A visit without notice', point: point('Test', 'the auditor counts the people in the hall, and compares the number with the stubs and the tickets sold.', 'people counted against tickets sold') },
  },
];

function buildProgramme(rng: Rng): DeskSheet {
  const house = rng.pick(HOUSES);
  const four = rng.shuffle(house.areas).slice(0, 4);
  return sheet({
    story: `You draw up the audit programme for ${house.name}.`,
    parts: [
      { ask: 'State four matters that the auditor looks into before testing single items.', title: 'Before the tests', points: rng.shuffle(START).slice(0, 4).map(half) },
      { ask: 'State the audit steps for each of these areas.', items: four.map((a) => a.text), title: 'Steps by area', points: four.map((a, i) => point(`(${ROMAN[i]}) ${a.text}`, a.step, a.guide)) },
      { ask: house.last.ask, title: house.last.title, points: [house.last.point] },
    ],
    watch: ['Name the record that you compare with the books, and who keeps it. “Check the fees” earns little.', 'For income begin with the people who used the service. For expenses begin with the books.', 'Keep to the areas that are asked, one step or two for each.'],
  });
}
function checkProgramme(s: DeskSheet): boolean {
  const house = HOUSES.find((h) => s.prompt.text.startsWith(`You draw up the audit programme for ${h.name}.`));
  const asked = [...s.prompt.text.matchAll(/^\((?:i|ii|iii|iv)\) (.+)$/gm)].map((m) => m[1]!);
  const lines = (s.answer[1]?.text ?? '').split('\n').slice(1);
  return house !== undefined && asked.length === 4 && asked.every((t, i) => { const a = house.areas.find((x) => x.text === t); return a !== undefined && (lines[i] ?? '').endsWith(a.step); }) && (s.answer[2]?.text ?? '').includes(house.last.point.text);
}
export const programmeUnit = theoryUnit('U20', 4, 'Theory: an audit programme for one house', 'Four matters before the tests, the steps for four areas, and one short question', buildProgramme, checkProgramme);
