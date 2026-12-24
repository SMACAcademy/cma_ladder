/** U20 templates, second part: income of a hospital (c5), the rooms of a hotel (c6), and its kitchen, banquets, staff and related trades (c7). */
import { RUPEES, rupees, val } from '../C/costing.shared';
import { asTwoMarks, err, fact, factTemplate, figureTemplate, grab, matchTemplate, scene, sceneTemplate, type Fact, type Scene } from './U01.shared';

const HOSPITALS = ['Sanjivani Hospital', 'Lakeside Mission Hospital', 'Jeevan Rekha Hospital', 'Karuna Hospital', 'Hillview Hospital'] as const;
const HOTELS = ['Hotel Rajhans', 'Hotel Blue Lotus', 'Hotel Pine Court', 'Hotel Sagar Kinara', 'Hotel Old Fort'] as const;
const count = (n: number) => n.toLocaleString('en-IN');

// ---------------------------------------------------------------- c5

const CARE: Fact[] = [
  fact('The auditor of a hospital compares the register of patients admitted with the bills.', 'The auditor of a hospital starts from the bills, since each patient has one for certain.', 'A patient who was admitted and never billed can be found only from the register.'),
  fact('A visiting doctor’s share is tested against the agreement and the list of operations.', 'A visiting doctor’s share is paid on the doctor’s own word.', 'The agreement gives the rate, and the list gives the number.'),
  fact('Free treatment and discounts of a hospital need the approval of the person named in its rules.', 'Free treatment and discounts of a hospital may be given by the billing clerk.', 'Otherwise a full bill could be paid and a smaller one recorded.'),
  fact('Advances paid by patients who are still on the ward on 31 March are a liability of the hospital.', 'Advances paid by patients who are still on the ward on 31 March are income of the hospital.', 'They are set against the final bill, and what is left over goes back to the patient.'),
  fact('Treatment given up to 31 March and not yet billed belongs to the income of the year.', 'Treatment given up to 31 March and not yet billed belongs to the next year.', 'The hospital has earned it by its work before the end of the year.'),
  fact('Amounts claimed from insurance companies are followed up, since a part is often refused.', 'Amounts claimed from insurance companies are as good as cash, since claims are always paid in full.', 'What the insurer has refused, and the patient will not pay, is no asset.'),
  fact('Fees of the pathology department are compared with its register of tests.', 'Fees of the pathology department cannot be tested, as tests leave no record.', 'The laboratory writes down each sample, and the cashier does not keep this register.'),
  fact('Sales of the hospital pharmacy are tested with the help of purchases and stock.', 'Sales of the hospital pharmacy are accepted as booked, as medicines cannot be counted.', 'What was bought and is no longer there must have been sold, used on a ward or lost.'),
  fact('Income from paying beds is worked out again from the days of stay and the rates approved.', 'Income from paying beds is estimated from the number of nurses.', 'Days times rate gives the amount that the books should show.'),
];
const care = factTemplate({ id: 'U20.true-of-hospital-income', conceptId: 'c5', difficulty: 'easy', about: 'the income of a hospital', facts: CARE, hints: ['Which record shows the service, and is it kept by somebody other than the cashier?'] });

const pharmacy = figureTemplate({
  id: 'U20.sales-the-pharmacy-should-show',
  conceptId: 'c5',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [open, bought] = [10_000 * rng.int(20, 60), 10_000 * rng.int(180, 420)];
    const close = 10_000 * rng.int(15, 65);
    const wards = 10_000 * rng.int(15, 60);
    const dead = 10_000 * rng.int(2, 9);
    const rate = rng.pick([20, 25, 30, 40]);
    const cost = open + bought - close - wards - dead;
    const expected = (cost * (100 + rate)) / 100;
    const booked = expected - 1000 * rng.int(20, 95);
    return {
      text: `The pharmacy of ${rng.pick(HOSPITALS)} sells to patients at cost plus ${rate}%. The table shows its year at cost. The auditor has counted the stock and has seen the approval for destroying the old medicines. Sales in the books are ${rupees(booked)}. By how much do they fall short of what should have been sold?`,
      tables: [{ head: ['Medicines, at cost', 'Amount'], rows: [
        ['Stock on 1 April', rupees(open)],
        ['Bought in the year', rupees(bought)],
        ['Issued to the wards, not sold', rupees(wards)],
        ['Out of date and destroyed', rupees(dead)],
        ['Stock on 31 March', rupees(close)],
      ] }],
      hints: ['Find the cost of what was sold to patients.', 'Then add the profit on cost.'],
      working: [
        { title: 'Cost of the medicines sold', text: `${rupees(open)} + ${rupees(bought)} − ${rupees(wards)} − ${rupees(dead)} − ${rupees(close)} = ${rupees(cost)}` },
        { title: 'Sales expected', text: `${rupees(cost)} × ${100 + rate}% = ${rupees(expected)}` },
        { title: 'Short', text: `${rupees(expected)} − ${rupees(booked)} = ${rupees(expected - booked)}` },
      ],
      explanation: `Sales of ${rupees(expected)} were to be expected, and ${rupees(expected - booked)} is missing. Medicines may have been given away, sold without a bill, or stolen.`,
      answer: expected - booked,
      errors: [
        err(expected - booked + (dead * (100 + rate)) / 100, 'Treated the destroyed medicines as sold.', 'They were destroyed with approval, so no sale is expected.', true),
        err(expected - booked + (dead * rate) / 100, 'Added a profit on the destroyed medicines.', 'Nothing was earned on them.'),
        err(expected - booked + (wards * (100 + rate)) / 100, 'Treated the issues to the wards as sold.', 'They were used on the wards and were not sold by the pharmacy.'),
        err(Math.abs(cost - booked), 'Forgot the profit on cost.', `Patients pay ${100 + rate}% of cost.`),
        err(Math.round((expected - booked) / (1 + rate / 100) / 100) * 100, 'Stated the gap at cost.', 'The gap in the sales is asked, and sales are at selling price.'),
      ],
    };
  },
  check(q) {
    const cost = val(q, 'Stock on 1 April') + val(q, 'Bought in the year') - val(q, 'Issued to the wards, not sold') - val(q, 'Out of date and destroyed') - val(q, 'Stock on 31 March');
    return cost * (1 + grab(q, /cost plus (\d+)%/) / 100) - grab(q, /in the books are ₹ ([\d,]+)/);
  },
});

const wards = figureTemplate({
  id: 'U20.ward-income-not-billed',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const rooms = [
      { name: 'General ward', rate: 100 * rng.int(8, 15), days: 10 * rng.int(60, 140), free: rng.int(20, 60) },
      { name: 'Shared room', rate: 100 * rng.int(20, 32), days: 10 * rng.int(30, 70), free: 0 },
      { name: 'Single room', rate: 100 * rng.int(40, 65), days: 10 * rng.int(10, 30), free: 0 },
    ];
    const [general, shared, single] = rooms as [typeof rooms[0], typeof rooms[0], typeof rooms[0]];
    const gross = rooms.reduce((t, r) => t + r.days * r.rate, 0);
    const free = general.free * general.rate;
    const expected = gross - free;
    const gap = general.rate * rng.int(10, 40);
    const booked = expected - gap;
    const errors = [
      err(gap + free, 'Left out the days without charge.', 'These days were approved as free, so no income is expected.', true),
      err(Math.abs(gap - general.free * (single.rate - general.rate)), 'Valued the free days at the rate of a single room.', 'The free days were on the general ward.'),
      err(Math.abs(gap - free), 'Took the free days off twice.', 'The income expected is after free days. The gap needs no second deduction.'),
      err(Math.abs(gap - general.free * (shared.rate - general.rate)), 'Valued the free days at the rate of a shared room.', 'The free days were on the general ward.'),
    ];
    return {
      text: `The table shows one month of ${rng.pick(HOSPITALS)}. The days of stay come from the register kept by the nurses. The medical superintendent approved ${general.free} days on the general ward without charge, for poor patients. The billing office booked ward income of ${rupees(booked)}. How much ward income has not been billed?`,
      tables: [{ head: ['Kind of bed', 'Days of stay', 'Rate for a day'], rows: rooms.map((r) => [r.name, count(r.days), rupees(r.rate)]) }],
      hints: ['Days times rate, kind by kind.', 'Take off what was approved as free.'],
      working: [
        ...rooms.map((r) => ({ title: r.name, text: `${count(r.days)} × ${rupees(r.rate)} = ${rupees(r.days * r.rate)}` })),
        { title: 'Less free days', text: `${general.free} × ${rupees(general.rate)} = ${rupees(free)}` },
        { title: 'Expected, less booked', text: `${rupees(expected)} − ${rupees(booked)} = ${rupees(gap)}` },
      ],
      explanation: `The register promises ${rupees(expected)}. The gap of ${rupees(gap)} points to patients without a bill, wrong rates, or free days without approval.`,
      answer: gap,
      errors,
    };
  },
  check(q) {
    const rows = q.prompt.tables![0]!.rows.map((r) => [r[1], r[2]].map((x) => Number(x!.replace(/[^\d]/g, ''))) as [number, number]);
    return rows.reduce((t, [d, r]) => t + d * r, 0) - grab(q, /approved (\d+) days/) * rows[0]![1] - grab(q, /ward income of ₹ ([\d,]+)/);
  },
});

const WARD: Scene[] = [
  scene('The register of the nurses shows 212 patients who went home in May. There are 204 final bills. What should the auditor do first?', 'Find the eight patients, and ask why they have no bill', 'Some may have been treated free with approval. If not, income is missing.', ['Work out an average bill, and add eight of them', 'Guessed in place of finding out.', 'First the reason has to be known.'], ['Ask the nurses to strike the eight names from their register', 'Would destroy the evidence.', 'The register is the independent record.'], ['Accept it, as some patients leave without a word', 'Took a general excuse.', 'Even then the hospital has a claim and a record of it.']),
  scene('Dr Menon, a visiting surgeon, gets 60% of the operation fees. The hospital paid for 48 operations in a month. The register of the operating theatre lists 41. What is the main question?', 'Whether seven operations were paid for but never took place', 'The theatre writes down each operation and has no interest in the doctor’s share. So its register is strong evidence.', ['Whether a share of 60% is too much for a surgeon who only visits', 'Questioned the terms.', 'The agreement fixes the rate. The number is in doubt.'], ['Whether 41 operations are enough for one month', 'Asked a question on workload.', 'The payment for seven others is the point.'], ['Whether the theatre should stop keeping a register', 'Would remove the control.', 'The register brought the matter to light.']),
  scene('On 31 March, 36 patients are on the wards. Treatment worth ₹ 14 lakh has been given, and they have paid ₹ 9 lakh in advance. What do the accounts of a hospital show?', 'Income of ₹ 14 lakh, with ₹ 5 lakh still to be received', 'The work was done in this year. The advances are set against it.', ['Income of ₹ 9 lakh, as this is what the patients have paid', 'Went by the money received.', 'Income follows the treatment that has been given.'], ['No income, as the final bills come in April', 'Went by the date of the bill.', 'The date of the bill does not change when the work was done.'], ['Income of ₹ 23 lakh, as both amounts count', 'Added the advance to the income.', 'The advance is a payment for the same treatment.']),
  scene('A legacy of ₹ 50 lakh was left to a hospital “for the children’s ward”. The hospital booked it as income of the year. What does the auditor suggest?', 'Show it as a fund for the children’s ward', 'The money is tied to the wish of the dead person. Booked as income, it would look free for use.', ['Leave it, as the money has been received', 'Looked only at the receipt.', 'What the money may be used for decides.'], ['Return it, as a hospital may not inherit', 'Invented a ban.', 'A hospital may accept a legacy on its terms.'], ['Show it as a loan from the family', 'Took a gift for a debt.', 'Nobody expects it back.']),
  scene('Claims of ₹ 40 lakh on insurance companies have been open for over a year. Letters show that ₹ 13 lakh was refused. How does the auditor of a hospital react?', 'Ask for a provision for what cannot be collected', 'What was refused has value only if the patient can still be made to pay.', ['Leave ₹ 40 lakh, as insurers are large companies', 'Judged by the size of the debtor.', 'They have said in writing that they will not pay.'], ['Ask for the whole ₹ 40 lakh to be written off now', 'Went too far.', 'Only a part was refused. The rest is looked at claim by claim.'], ['Move ₹ 13 lakh to the fixed assets', 'Moved a loss to another place.', 'A refused claim is no asset at all.']),
  scene('The machine in the X-ray room counted 1,960 pictures in a month. The cash book shows fees for 1,610. What could explain the gap without any fraud?', 'Pictures taken again, and approved free cases', 'These should be written down. What is still open after that points to fees that were not recorded.', ['A higher fee than in the month before', 'Explained an amount and not a number.', 'The gap is in the number of pictures.'], ['Patients who came in the morning and not at night', 'Named a time and no reason.', 'The machine counts at all hours.'], ['Pictures that the doctor looked at only the next day', 'Named a delay that changes nothing.', 'Each picture counts once, whenever it is looked at.']),
  scene('In a charity hospital, one clerk writes the bill, takes the cash and approves discounts. Which change helps most?', 'Give each of the three tasks to a different person', 'A clerk who does all three can take the full amount and record a discount. Three people would have to work together.', ['Let the clerk sign each bill in three places', 'Added signatures by the same hand.', 'It is still one person.'], ['Pay the clerk more, so that there is no temptation', 'Relied on a hope.', 'Pay does not replace a control.'], ['Print the bills on better paper with a new logo', 'Changed the look.', 'The weakness is in the tasks.']),
  scene('An auditor wants to know if a hospital charged the right rates. Which comparison is the best?', 'Bills against the list of rates approved by the board', 'The approved list says what should be charged. Any other rate needs an explanation.', ['Bills against the bills of the month before', 'Compared the hospital with itself.', 'The same wrong rate may stand in both months.'], ['Bills against the cash that was received', 'Tested the payment, not the rate.', 'A wrong bill may be paid in full.'], ['Bills against the rates of another hospital', 'Compared two different houses.', 'Each hospital fixes its own rates.']),
  scene('A company sends its staff to a hospital for treatment and pays each quarter. On 31 March, bills of ₹ 22 lakh are open. The company has written that it disputes ₹ 5 lakh as treatment without its consent. What does the auditor do?', 'Reads the agreement, and tests whether ₹ 5 lakh can be collected', 'The agreement says which treatments need consent. If the company need not pay, the claim has no value, and a provision is needed.', ['Accepts ₹ 22 lakh, as the treatment was given', 'Took work done for money to come.', 'The company pays only what it has agreed to.'], ['Leaves out ₹ 22 lakh, as the company is in dispute', 'Threw out the good claim with the doubtful one.', '₹ 17 lakh is not disputed.'], ['Sends the bill for ₹ 5 lakh to the Government', 'Named somebody who owes nothing.', 'The hospital has a contract with the company.']),
  scene('A hospital gets oxygen and blood for its patients from outside, and charges them on. The register of the wards shows 640 units used, the bills 575. What is a sensible next step?', 'Trace units from the ward register to single bills', 'The ward notes each unit by patient. Going from there to the bills finds those who were not charged.', ['Trace units from the bills to the ward register', 'Went in the wrong direction.', 'A unit that was never billed is on no bill.'], ['Ask the supplier to send fewer units each month', 'Gave advice on buying.', 'The patients needed 640 units.'], ['Raise the price, so that 575 units cover the cost', 'Hid the gap in a new price.', 'Other patients would pay for what was not billed.']),
  scene('The outpatient desk of a hospital issues tokens and takes ₹ 300 for each visit. The cash agrees with the counterfoils every day. Yet doctors’ diaries show 15 more patients a day than tokens. What does this mean?', 'Some patients were seen without a token or a payment', 'Cash and counterfoils agree, as both leave out the same patients. The diaries are kept by people who do not touch the money.', ['The desk is above doubt, as cash and counterfoils agree', 'Compared two records of the same desk.', 'Both can leave out the same visit.'], ['The doctors work too slowly and should see fewer people', 'Looked at the speed of work.', 'The number of payments is in question.'], ['The fee of ₹ 300 is too low for a hospital of this size', 'Asked a question of policy.', 'The gap lies in the number of patients.']),
  scene('A hospital buys linen for ₹ 14 lakh a year. The laundry contractor returns fewer sheets than were sent, but bills for all of them. No list goes with the bundles. Which control is missing?', 'A signed count when linen leaves and when it returns', 'With two counts the loss shows at once and can be taken off the contractor’s bill.', ['A larger order of linen at the start of each year', 'Made up for the loss with money.', 'The sheets would go on vanishing.'], ['A colour for the sheets that patients like better', 'Looked at taste.', 'The number of sheets is the problem.'], ['A longer contract with the same laundry contractor', 'Rewarded the one who loses the linen.', 'Without a count nothing would change.']),
];
const ward = sceneTemplate({ id: 'U20.a-day-in-the-hospital', conceptId: 'c5', difficulty: 'complex', scenes: WARD, hints: ['Which record is kept by somebody who has nothing to do with the money?'] });

// ---------------------------------------------------------------- c6

const rooms = figureTemplate({
  id: 'U20.room-income-from-occupancy',
  conceptId: 'c6',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const n = 10 * rng.int(4, 12);
    const days = rng.pick([30, 31]);
    const share = rng.pick([50, 60, 70, 75, 80]);
    const tariff = 100 * rng.int(24, 60);
    const nights = (n * days * share) / 100;
    if (!Number.isInteger(nights)) return null;
    const corp = 10 * rng.int(8, Math.floor(nights / 40));
    const off = rng.pick([10, 15, 20, 25]);
    const free = rng.int(6, 20);
    const answer = (nights - free) * tariff - (corp * tariff * off) / 100;
    return {
      text: `${rng.pick(HOTELS)} has ${n} rooms of one kind at ${rupees(tariff)} a night. By the daily reports of the housekeeping, ${share}% of the rooms were occupied over a month of ${days} days. Of these room nights, ${corp} were let to companies at a discount of ${off}%, and ${free} were given free with the approval of the general manager. All others paid the full rate. What room income should the auditor expect?`,
      conventions: ['Ignore GST.'],
      hints: ['How many room nights were used in the month?', 'Free nights bring nothing, and company nights bring less.'],
      working: [
        { title: 'Room nights used', text: `${n} × ${days} × ${share}% = ${count(nights)}` },
        { title: 'Full rate', text: `(${count(nights)} − ${free} − ${corp}) × ${rupees(tariff)} = ${rupees((nights - free - corp) * tariff)}` },
        { title: 'Companies', text: `${corp} × ${rupees(tariff)} × ${100 - off}% = ${rupees((corp * tariff * (100 - off)) / 100)}` },
        { title: 'Room income expected', text: rupees(answer) },
      ],
      explanation: `The expected income is ${rupees(answer)}. The auditor compares it with the books and looks into any larger difference.`,
      answer,
      errors: [
        err(nights * tariff - (corp * tariff * off) / 100, 'Took the free nights as paid.', 'They were given free with approval.', true),
        err((nights - free) * tariff, 'Left out the discount of the companies.', `They pay ${100 - off}% of the rate.`),
        err((nights - free - corp) * tariff, 'Left out the company nights altogether.', 'They bring income, though less than the full rate.'),
        err(((nights - free) * tariff * (100 - off)) / 100, 'Gave the discount to all guests.', 'It holds for the company nights only.'),
        err((n * days - free) * tariff - (corp * tariff * off) / 100, 'Took all rooms as occupied.', `Only ${share}% of the rooms were used.`),
      ],
    };
  },
  check(q) {
    const g = (re: RegExp) => grab(q, re);
    const used = (g(/has (\d+) rooms/) * g(/month of (\d+) days/) * g(/housekeeping, (\d+)%/)) / 100;
    return g(/at ₹ ([\d,]+) a night/) * (used - g(/and (\d+) were given free/) - (g(/nights, (\d+) were let/) * g(/discount of (\d+)%/)) / 100);
  },
});

const nights = figureTemplate({
  id: 'U20.nights-that-nobody-billed',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const tariff = 100 * rng.int(25, 60);
    const billed = 10 * rng.int(90, 200) + rng.int(1, 9);
    const [free, staff, leak] = [rng.int(5, 18), rng.int(5, 25), rng.int(32, 70)];
    if (new Set([free, staff, leak]).size < 3) return null;
    const slept = billed + free + staff + leak;
    const listed = free + rng.int(4, 12);
    const answer = leak * tariff;
    return {
      text: `In one month the housekeeping of ${rng.pick(HOTELS)} made up ${count(slept)} rooms after a night’s use. The front office billed ${count(billed)} room nights at ${rupees(tariff)}. It lists ${listed} more nights as free, but the general manager approved only ${free} of them. Staff on night duty used ${staff} nights, as the rules allow. How much income has to be explained?`,
      conventions: ['All rooms have the same rate. Ignore GST.'],
      hints: ['Which nights without a bill have a proper reason?', 'A note without approval is not a reason.'],
      working: [
        { title: 'Nights without a bill', text: `${count(slept)} − ${count(billed)} = ${slept - billed}` },
        { title: 'With a proper reason', text: `${free} approved + ${staff} night duty = ${free + staff}` },
        { title: 'To be explained', text: `${slept - billed} − ${free + staff} = ${leak} nights × ${rupees(tariff)} = ${rupees(answer)}` },
      ],
      explanation: `${leak} nights have neither a bill nor a proper reason. At ${rupees(tariff)} this is ${rupees(answer)}. Guests may have paid in cash without being entered.`,
      answer,
      errors: [
        err((leak - (listed - free)) * tariff, 'Accepted all nights that the front office lists as free.', 'Only the approved ones have a proper reason.', true),
        err((leak + free + staff) * tariff, 'Took all nights without a bill.', 'Approved free nights and nights of duty staff need no bill.'),
        err((leak + staff) * tariff, 'Left out the nights of the staff on duty.', 'The rules allow them.'),
        err((leak - listed) * tariff, 'Took off the approved free nights twice.', 'They are a part of the nights that the front office lists.'),
      ],
    };
  },
  check: (q) => (grab(q, /made up ([\d,]+) rooms/) - grab(q, /billed ([\d,]+) room nights/) - grab(q, /approved only (\d+) of/) - grab(q, /duty used (\d+) nights/)) * grab(q, /nights at ₹ ([\d,]+)/),
});

const STAY: Scene[] = [
  scene('Why does the auditor of a hotel compare the housekeeping report with the bills of the front office?', 'The two are kept by different people', 'The housekeeping sees which beds were slept in, and has no hand in the money. A room without a bill shows up.', ['The two are kept by one and the same person', 'Turned the facts round.', 'Records of one person would prove little.'], ['The front office cannot write bills alone', 'Named a reason that is not so.', 'It does write them. The question is whether all are written.'], ['The housekeeping decides on the rates', 'Gave the housekeeping a strange task.', 'The management fixes the rates.']),
  scene('A receptionist gave a discount of 40%. The rules allow the reception 10%, and more only with the manager’s approval. No approval is on file. What is the finding?', 'The discount went beyond the power of the reception', 'The guest may have paid the full rate, with the difference kept back. So other discounts of this person are tested.', ['The discount is fine, as the room was let', 'Looked only at the result.', 'The limit exists to stop misuse.'], ['The discount should have been 50% for all guests', 'Went the wrong way.', 'Anything above 10% needs approval.'], ['The guest has to pay back the discount', 'Turned to the wrong person.', 'The guest accepted an offer.']),
  scene('Guests have paid ₹ 6 lakh in advance for rooms in April and May. How do the accounts of a hotel to 31 March show it?', 'As a liability to the guests', 'The rooms have not yet been used. The hotel owes a stay or a refund.', ['As room income of the year', 'Went by the date of the money.', 'The stay lies in the next year.'], ['As a reserve of the hotel', 'Took money of the guests for its own.', 'A reserve comes out of profit.'], ['As a debt of the guests', 'Turned the relation round.', 'The guests have paid. The hotel owes.']),
  scene('A group cancelled 20 rooms one day before arrival. The contract keeps the advance of ₹ 1.5 lakh for the hotel in this case. The books still show it as an advance after five months. What is right?', 'Take it to income, as the hotel may keep it', 'The contract settles it. Before that, the auditor reads the clause and asks if the group disputes it.', ['Leave it, as the group may come one day', 'Kept a debt that no longer exists.', 'The contract gives the money to the hotel.'], ['Pay it back, as no room was used', 'Overlooked the contract.', 'The rooms were held free for the group.'], ['Take it off the expenses for cleaning the rooms', 'Chose the wrong place.', 'It is income from a cancelled booking.']),
  scene('A hotel gets many bookings through a travel site, which keeps 18% and pays the rest. The hotel books only what it receives. What does the auditor note?', 'Income and commission are both shown too low', 'The guest pays the full price for the room, and the commission is a cost of selling. The profit is the same, but both figures matter.', ['The profit is shown too high by 18%', 'Saw an effect on the profit.', 'Income and cost are too low by the same amount.'], ['The profit is shown too low by 18%', 'Saw an effect on the profit.', 'Income and cost are too low by the same amount.'], ['Nothing, as the site is not the guest', 'Missed the point.', 'The guest’s price and the site’s share are two amounts.']),
  scene('A guest register shows that room 210 was let on 26 nights in June. The bills cover 26 nights as well. Yet the laundry changed the linen of room 212, shown as empty, on 14 days. What follows?', 'Room 212 may have been let without being entered', 'Clean linen for an empty room makes no sense. The laundry record is a clue that nobody at the desk controls.', ['Room 210 should have been billed for 40 nights', 'Mixed up the two rooms.', 'For room 210 register and bills agree.'], ['The laundry should wash less, to save water', 'Looked at the cost of washing.', 'The question is who slept in the room.'], ['Room 212 needs new linen of a better kind', 'Looked at the linen.', 'The question is who slept in the room.']),
  scene('A hotel must report foreign guests to the authorities and hold a number of licences. Why does this concern the auditor of the accounts?', 'A lost licence or a penalty may hit the business', 'The auditor asks which laws are central to the business, whether licences are in force, and whether any notice has come.', ['It is of no concern, as the police deal with it', 'Drew the line too early.', 'Breaking such laws can cost the hotel its business.'], ['The auditor has to apply for the licences', 'Gave the auditor a task of the hotel.', 'The management has to keep the law.'], ['The licences are a kind of room income', 'Mixed up a permit and income.', 'A licence costs money and brings none by itself.']),
  scene('Average room rates fell from ₹ 4,200 to ₹ 3,300, while the list prices are the same as last year. What does the auditor look into?', 'Discounts, free rooms and nights that were not billed', 'Each of them lowers the average. The auditor tests which of them grew and who approved them.', ['The price of the furniture in the rooms', 'Looked at an asset.', 'It does not change the average rate.'], ['The pay of the cooks in the restaurant', 'Looked at an expense.', 'It does not change the average rate.'], ['The number of rooms that were closed for repair', 'Looked at the number of rooms.', 'Closed rooms bring no nights at all, so they do not lower the average of the nights sold.']),
  scene('A guest stayed four nights, but the bill shows three. The key was given back on the fifth day. The desk says that the last night was “a gesture”. What should the auditor see?', 'A written approval of the free night by the manager', 'A free night is income given up. Without an approval the guest may have paid, and the money may be gone.', ['A letter of thanks from the guest to the desk', 'Asked the wrong person.', 'The guest cannot approve a free night.'], ['A second bill for the same guest at half the rate', 'Invented a compromise.', 'Either the night was approved as free, or it is due in full.'], ['A note by the desk that the guest was friendly', 'Accepted the word of the desk.', 'The desk may not give nights away.']),
  scene('Hotel guests pay foreign money at the desk. The desk changes it at a rate of its own and enters rupees. What does the auditor compare?', 'The rates used with those of the bank on the same days', 'If guests get a worse rate than is entered, the difference may stay with the clerk. A licence to change money is needed too.', ['The names of the guests with those of last month', 'Looked at people and not at rates.', 'The gain lies in the rate.'], ['The rupees entered with the rupees in the drawer', 'Compared two results of the same entry.', 'Both may rest on a wrong rate.'], ['The country of the guests with the room they used', 'Compared two unrelated facts.', 'It says nothing on the rate.']),
  scene('Telephone, laundry and minibar bring in ₹ 90 for each night in one hotel of a chain, and ₹ 310 in another of the same class. What may explain the low figure?', 'Extras that do not reach the bills of the guests', 'Slips may arrive after the guest has left, or not at all. The auditor follows some slips to the bill.', ['Rooms that are larger than those of the other hotel', 'Looked at the rooms.', 'Size does not change what guests use.'], ['Taxes that are higher in the town of the other hotel', 'Looked at the tax.', 'Income is compared before tax.'], ['Guests who pay by card and not with bank notes', 'Looked at the way of payment.', 'It does not change the amount of the bill.']),
  scene('A company books 300 nights a year at a special rate of ₹ 2,800. In the bills of May the rate is ₹ 2,300. What settles which rate is right?', 'The signed contract with the company, with any change to it', 'The contract is evidence from both sides. A lower rate needs a change that the manager has approved.', ['The rate that most other companies pay in that month', 'Compared with other contracts.', 'Each contract has its own rate.'], ['The rate that the clerk at the desk remembers best', 'Trusted a memory.', 'The clerk may have made the mistake.'], ['The rate that gives the hotel the larger profit', 'Let the wish decide.', 'The agreed rate counts, whatever its effect.']),
  scene('Six shops in the lobby of a hotel pay a fixed rent and 5% of their sales. The hotel accepts the sales figures that the shops send by phone. What does the auditor suggest?', 'Ask the shops for certified sales, as the lease allows', 'The hotel depends on a figure that only the shop knows. A certificate or a look at the shop’s books protects the income.', ['Give up the 5%, as it cannot be tested by anybody', 'Gave income away.', 'The figure can be tested, if the lease says so.'], ['Accept the phone calls, as the shops are good tenants', 'Took good manners for evidence.', 'The shop gains by naming a low figure.'], ['Book the 5% only when a shop has closed for good', 'Put off the income.', 'The rent on sales is due for each year.']),
  scene('The hotel billed ₹ 40 lakh to travel agents, who pay after 60 days. ₹ 9 lakh is older than a year, and two of the agents have closed. What does the auditor want to see?', 'A decision on what is lost, and a provision for it', 'Claims on agents that have closed are worth little. The age of the debts shows where to look.', ['A list of rooms that agents have booked for next year', 'Looked at the future.', 'The old claims have to be valued now.'], ['A transfer of the ₹ 9 lakh to advances from guests', 'Turned a claim into a debt.', 'The agents owe this money to the hotel.'], ['A new term of 90 days for all agents of the hotel', 'Changed the rule for the future.', 'The closed agents will not pay in any case.']),
];
const stay = sceneTemplate({ id: 'U20.at-the-front-desk', conceptId: 'c6', difficulty: 'medium', scenes: STAY, hints: ['Who used a room, who paid for it, and who approved a lower price?'] });

// ---------------------------------------------------------------- c7

const guards = matchTemplate({
  id: 'U20.match-danger-and-control',
  conceptId: 'c7',
  difficulty: 'easy',
  intro: 'Match each danger in a hotel or a similar business with the control that meets it best.',
  heads: ['Danger', 'Control'],
  hints: ['Which control would show this very danger?'],
  pairs: [
    ['Dishes leave the kitchen without a bill', 'The kitchen cooks only against a numbered order slip, compared with the bills'],
    ['A guest leaves before a drink from last night is on the bill', 'The bar sends each slip to the front office at once'],
    ['Costly food disappears from the store', 'Issues only against a signed request, and counts without notice'],
    ['Wages are paid to casual workers who were not there', 'A daily list signed by the head of the department and compared with the payment'],
    ['A banquet is billed for fewer guests than came', 'A count of plates, signed by the host and compared with the contract'],
    ['Towels and cutlery are lost bit by bit', 'A regular count, with losses noted and approved'],
    ['Cinema seats are sold without a ticket', 'Numbered tickets, whose stubs are compared with the seats taken'],
    ['A shop in the lobby pays too little rent', 'The lease is compared with the rent received month by month'],
  ],
});

const kitchen = figureTemplate({
  id: 'U20.restaurant-sales-from-food-cost',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const rate = rng.pick([25, 30, 32, 40]);
    const cost = 1000 * rate * rng.int(12, 40);
    const [open, close, meals] = [1000 * rng.int(40, 120), 1000 * rng.int(40, 120), 1000 * rng.int(15, 60)];
    const bought = cost - open + close + meals;
    if (bought <= 0 || open === close) return null;
    const expected = (cost * 100) / rate;
    const booked = expected - 1000 * rng.int(30, 140);
    return {
      text: `In the restaurant of ${rng.pick(HOTELS)}, food costs ${rate}% of sales in a normal month. In May, food was bought for ${rupees(bought)}. The stock was ${rupees(open)} at the start and ${rupees(close)} at the end. Meals of the staff took food of ${rupees(meals)}. Sales in the books are ${rupees(booked)}. How far are they below the sales that the food used would lead one to expect?`,
      hints: ['Which food went to paying guests?', `This food is ${rate}% of the sales to be expected.`],
      working: [
        { title: 'Food for guests', text: `${rupees(open)} + ${rupees(bought)} − ${rupees(close)} − ${rupees(meals)} = ${rupees(cost)}` },
        { title: 'Sales expected', text: `${rupees(cost)} ÷ ${rate}% = ${rupees(expected)}` },
        { title: 'Gap', text: `${rupees(expected)} − ${rupees(booked)} = ${rupees(expected - booked)}` },
      ],
      explanation: `The food used points to sales of ${rupees(expected)}. The gap of ${rupees(expected - booked)} may come from waste, theft, larger portions, or dishes without a bill.`,
      answer: expected - booked,
      errors: [
        err(expected - booked + (meals * 100) / rate, 'Counted the meals of the staff as sold.', 'The staff do not pay for them.', true),
        err(Math.abs((bought * 100) / rate - booked), 'Used the food bought in place of the food used by guests.', 'Stocks and staff meals have to be taken into account.'),
        err(Math.abs((cost * (100 + rate)) / 100 - booked), `Added ${rate}% to the cost.`, `The cost is ${rate}% of sales, so it is divided by ${rate}%.`),
        err(Math.abs(((cost + 2 * (close - open)) * 100) / rate - booked), 'Exchanged the two stocks.', 'The stock at the start is added, and the stock at the end is taken off.'),
      ],
    };
  },
  check(q) {
    const g = (re: RegExp) => grab(q, re);
    const used = g(/bought for ₹ ([\d,]+)\./) + g(/stock was ₹ ([\d,]+) at/) - g(/and ₹ ([\d,]+) at the end/) - g(/took food of ₹ ([\d,]+)\./);
    return (used * 100) / g(/food costs (\d+)% of sales/) - g(/in the books are ₹ ([\d,]+)/);
  },
});

const TRADE: Scene[] = [
  scene('A travel agency sold air tickets for ₹ 90 lakh on behalf of airlines, and keeps a commission of 5%. The airlines set the price and carry the passengers. The agency shows an income of ₹ 90 lakh. What is right?', 'An income of ₹ 4.5 lakh, as the agency only arranges the sale', 'The flight is the service of the airline. The agent earns the commission, and passes the rest on.', ['An income of ₹ 90 lakh, as this is what customers paid', 'Took money of others for income.', 'The larger part belongs to the airlines.'], ['An income of ₹ 85.5 lakh, which goes to the airlines', 'Took the share of the airlines.', 'The agency keeps the commission and not this part.'], ['No income, as the agency owns no aircraft at all', 'Left out what was earned.', 'The commission is earned by arranging the sale.']),
  scene('The banquet contract is for 300 guests at ₹ 900 a plate, with a charge for each further plate. The kitchen’s count, signed by the host, shows 352 plates. The bill is for 300. What is missing?', 'Income of ₹ 46,800 for 52 further plates', '352 − 300 = 52 plates at ₹ 900. The signed count proves them.', ['Nothing, as the contract names 300 guests', 'Read only half of the contract.', 'It also charges for further plates.'], ['Income of ₹ 3,16,800 for 352 plates', 'Forgot that 300 plates were billed.', 'Only the difference is missing.'], ['A refund of ₹ 46,800 to the host', 'Turned the direction round.', 'The host had more plates than were billed.']),
  scene('Casual workers of a hotel are paid in cash each evening. The wage sheet of a quiet Monday lists 40 names, that of a full Saturday 38. What does the auditor suspect?', 'Names of people who were not there', 'Few guests need few workers. The auditor compares the sheet with the gate record and the number of guests.', ['Too few workers on the Monday', 'Read the figures the wrong way.', 'The Monday had more names than the Saturday.'], ['Too high a wage on the Saturday', 'Looked at the rate.', 'The number of names is odd.'], ['Guests who work for their dinner', 'Imagined an unlikely story.', 'Invented names are the usual danger.']),
  scene('Food cost in a restaurant rose from 31% to 39% of sales. Prices on the menu and prices of food are unchanged. Which step helps to find the reason?', 'Compare the order slips of the kitchen with the bills', 'Food used without sales points to dishes that were not billed, to waste or to theft. The slips show the first of these.', ['Compare the menu with that of a rival', 'Looked outside.', 'The reason lies in this kitchen or at the till.'], ['Compare the rent with that of last year', 'Looked at another cost.', 'Rent is not a part of food cost.'], ['Compare the wages with the number of tables', 'Looked at another cost.', 'Wages are not a part of food cost.']),
  scene('A cinema has 400 seats. The report of one evening shows 150 tickets sold. A visit by the auditor finds about 260 people in the hall. What should be compared at once?', 'The stubs at the door with the tickets sold at the counter', 'People without a ticket, or with a used one, show that money was taken past the counter.', ['The length of the film with the length of the break', 'Compared two unrelated times.', 'The number of people is the point.'], ['The rent of the film with the pay of the staff', 'Compared two expenses.', 'The gap lies in the income.'], ['The price of a ticket with that of another cinema', 'Compared prices.', 'The number of tickets is the point.']),
  scene('The wine store of a hotel shows 60 bottles in the register, and 47 on the shelf. The barman says that 13 were broken last week. What does the auditor ask for?', 'The breakage note, its approval, and the broken necks', 'Many hotels keep the necks of broken bottles as proof. Without a note and an approval, it is only a story.', ['A new register that begins with 47 bottles', 'Wiped out the difference.', 'The loss of 13 bottles has to be explained.'], ['A lower price for the 47 bottles left', 'Moved on to the price.', 'The loss of 13 bottles has to be explained first.'], ['A larger store, so that bottles stand safely', 'Took the story for proven.', 'First it has to be shown that they were broken.']),
  scene('A hotel replaced all its carpets for ₹ 38 lakh and bought new glasses for ₹ 2 lakh to replace broken ones. The accountant books ₹ 40 lakh as repairs. What does the auditor suggest?', 'Show the carpets as an asset, the glasses as an expense', 'Carpets last for years. Replacing broken glasses goes on all the time and keeps the stock as it was.', ['Show both as assets, as both can be touched', 'Took touch for the test.', 'The time of use and the policy on small items decide.'], ['Show both as expenses, as both wear out', 'Forgot depreciation.', 'What serves for years is spread over them.'], ['Show the glasses as an asset, the carpets as an expense', 'Exchanged the two.', 'The carpets have the long life.']),
  scene('An amusement park sells day passes at the gate and through schools. Which test best shows whether all income of the gate was recorded?', 'The counter of the turnstile against the passes sold', 'The turnstile counts each person who goes in, and no cashier can alter it.', ['The number of rides against the pay of the staff', 'Compared two things that do not depend on each other.', 'Neither shows how many people came.'], ['The passes sold against the cash book of the park', 'Started from what was recorded.', 'A visitor without a pass is in neither.'], ['The weather of the year against that of last year', 'Used a rough hint.', 'It may explain a trend, but proves no figure.']),
  scene('A travel agency buys 200 seats on a charter flight at its own risk for ₹ 16 lakh, sets the price itself, and sells them for ₹ 21 lakh. Seats that nobody buys are its loss. How is this shown?', 'Income of ₹ 21 lakh and a cost of ₹ 16 lakh', 'Here the agency carries the risk and sets the price. It sells on its own account and is no mere agent.', ['Income of ₹ 5 lakh, as an agency earns commission', 'Applied the rule for agents to a trader.', 'The agency bought the seats and bears the risk.'], ['Income of ₹ 16 lakh, as the seats were bought', 'Took the cost for the income.', 'Passengers paid ₹ 21 lakh.'], ['Income of ₹ 37 lakh, as both amounts were paid', 'Added cost and income.', 'One amount came in, the other went out.']),
  scene('Before the show, the manager of a cinema locks up the tickets that are left over. After the show, 12 of the locked tickets are missing, and 12 seats were taken without a counterfoil. What is likely?', 'Tickets were sold after the count, and the money kept', 'Numbers of the locked tickets show which are gone. Somebody with access to the safe took part.', ['The film ran longer than was planned that evening', 'Looked at the time.', 'It does not make tickets vanish.'], ['The printer delivered 12 tickets too few that week', 'Blamed the printer.', 'They were counted and locked up before the show.'], ['The guests of the evening had lost their tickets', 'Took missing stubs for lost ones.', 'The missing tickets came out of the safe.']),
  scene('A restaurant sells mostly through two delivery platforms. Its books show the bank receipts of ₹ 62 lakh as sales. The platforms’ statements show orders of ₹ 80 lakh, charges of ₹ 15 lakh and refunds of ₹ 3 lakh. What is right?', 'Sales of ₹ 77 lakh, and charges of ₹ 15 lakh as a cost', '₹ 80 lakh less refunds of ₹ 3 lakh were sold. The charges are a cost of selling, so both figures belong in the accounts.', ['Sales of ₹ 62 lakh, as only this much reached the bank', 'Set the charges off against sales.', 'The profit is the same, but sales and costs are both too low.'], ['Sales of ₹ 80 lakh, and refunds as sales of the next year', 'Counted meals that were paid back.', 'What was refunded was not sold in the end.'], ['Sales of ₹ 95 lakh, as the charges are added to the orders', 'Added a cost to the sales.', 'The platforms take their charges out of the price.']),
  scene('A water park closes a slide after an accident. A visitor claims ₹ 12 lakh before a court. The insurance ran out two months before. What does this mean for the accounts?', 'Judge the claim with the lawyer, for a provision or a note', 'If payment is likely, a provision is needed. If it is only possible, a note tells the readers. No insurer will step in.', ['Nothing, as the court has not yet given its judgment', 'Waited for certainty.', 'Accounts also show what is likely.'], ['Show ₹ 12 lakh as a claim on the former insurer', 'Relied on a policy that had ended.', 'It had run out before the accident.'], ['Take ₹ 12 lakh out of the ticket sales of the year', 'Mixed up income and a loss.', 'The tickets were sold, whatever the court says.']),
];
const trade = sceneTemplate({ id: 'U20.kitchen-banquet-and-tickets', conceptId: 'c7', difficulty: 'complex', scenes: TRADE, hints: ['Compare what was used or who came with what was billed.'] });

export const houseTemplates = asTwoMarks(care, pharmacy, wards, ward, rooms, nights, stay, guards, kitchen, trade);
