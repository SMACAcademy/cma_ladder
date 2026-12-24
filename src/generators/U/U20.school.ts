/** U20 templates, first part: where the audit of an institution starts (c1), fees from the roll (c2), funds, grants and deposits (c3), expenses and assets (c4). */
import { RUPEES, rupees } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, factTemplate, figureTemplate, grab, item, matchTemplate, scene, sceneTemplate, tfTemplate, type Fact, type Scene } from './U01.shared';

const SCHOOLS = ['Bakul Vidyalaya', 'Neem Tree School', 'Sarvodaya High School', 'Riverbank Public School', 'Ashoka Kanya Vidyalaya'] as const;
const count = (n: number) => n.toLocaleString('en-IN');

// ---------------------------------------------------------------- c1

const START: Fact[] = [
  fact('The auditor of a school run by a trust reads the trust deed first.', 'The auditor of a school run by a trust has no reason to read the trust deed.', 'The deed says what the money may be used for, who may decide, and often how the auditor is appointed.'),
  fact('The minutes of the governing body show who approved fees, concessions and large purchases.', 'The minutes of the governing body are of no use to an auditor, as they hold no figures.', 'The auditor compares what was approved with what stands in the books.'),
  fact('In an institution without owners, the auditor compares the results with the budget and asks for the reasons of large gaps.', 'In an institution without owners, the budget is secret and is not shown to the auditor.', 'Nobody watches the profit there, so the budget is an important check on spending.'),
  fact('Good control in a school means that fees are not received and recorded by the same person alone.', 'Good control in a school means that one trusted clerk receives, records and banks all fees.', 'If one person does everything, a fee can be taken and never recorded.'),
  fact('A hospital may be run by the Government, a trust, a society, a company or a single owner, and the law to be followed differs.', 'All hospitals follow one and the same law on accounts, whoever runs them.', 'The form decides who appoints the auditor and which report is due.'),
  fact('Money collected in cash each day should be banked in full and soon, without paying expenses out of it.', 'Money collected in cash each day should be used first to pay the expenses of that day.', 'Receipts that are banked whole can be traced from the counter to the bank statement.'),
  fact('A charity keeps money that was given for a named purpose apart from its general money.', 'A charity may use money that was given for a named purpose for whatever is urgent.', 'The giver decided on the purpose, and the institution accepted the gift on those terms.'),
  fact('Receipt books of a school are numbered beforehand, and unused books are kept under lock.', 'Receipt books of a school are numbered by the cashier after the money has come in.', 'A missing number then shows that a receipt may have been issued and hidden.'),
  fact('The auditor of a hotel studies its internal control before testing single bills.', 'The auditor of a hotel tests every bill, since controls in a hotel mean nothing.', 'Thousands of small bills are issued each week. The auditor has to know where the system is weak.'),
  fact('A surplus of a charitable school is kept for its purposes.', 'A surplus of a charitable school is shared out among the trustees.', 'A charity has no owners who could claim a profit.'),
];
const start = tfTemplate({ id: 'U20.tf-where-to-start', conceptId: 'c1', difficulty: 'easy', facts: START, hints: ['Who gave the money, who may decide on it, and who watches?'] });

const papers = matchTemplate({
  id: 'U20.match-paper-and-use',
  conceptId: 'c1',
  difficulty: 'easy',
  intro: 'Match each record of an institution with the use that the auditor makes of it.',
  heads: ['Record', 'Use'],
  hints: ['Which question can this record answer, and no other of them?'],
  pairs: [
    ['Trust deed', 'To see for which purposes the money of the institution may be spent'],
    ['Attendance roll of the classes', 'To work out how many pupils should have paid fees'],
    ['Letter in which the Government sanctions a grant', 'To read the amount and the conditions of public money'],
    ['Register of patients admitted', 'To test whether each stay on a ward led to a bill'],
    ['Daily occupancy report of a hotel', 'To compare the rooms used with the room bills'],
    ['Budget approved by the governing body', 'To compare what was spent with what was planned'],
    ['Accession register of the library', 'To test whether the books bought can be found on the shelves'],
    ['Agreement with a visiting surgeon', 'To test the share of the operation fees that was paid out'],
  ],
});

// ---------------------------------------------------------------- c2

const roll = figureTemplate({
  id: 'U20.fees-that-the-roll-promises',
  conceptId: 'c2',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const pupils = 10 * rng.int(30, 90);
    const [left, joined] = [rng.int(5, 20), rng.int(5, 25)];
    if (left === joined) return null;
    const fee = 100 * rng.int(15, 45);
    const free = rng.int(5, 25);
    const expected = pupils * 2 * fee + (pupils - left + joined) * 2 * fee - free * 4 * fee;
    const booked = expected - fee * rng.int(4, 30);
    return {
      text: `${rng.pick(SCHOOLS)} charges ${rupees(fee)} a pupil for each of the four quarters. The roll had ${count(pupils)} pupils in the first two quarters. At the end of the second quarter ${left} pupils left and ${joined} joined. The governing body freed ${free} pupils from all fees of the year, and these stayed all year. The books show fee income of ${rupees(booked)}. How much fee income is missing in the books?`,
      hints: ['Work out the pupils for each quarter.', 'Take off the pupils who pay nothing, for all four quarters.'],
      working: [
        { title: 'Quarters 1 and 2', text: `${count(pupils)} × 2 × ${rupees(fee)} = ${rupees(pupils * 2 * fee)}` },
        { title: 'Quarters 3 and 4', text: `(${count(pupils)} − ${left} + ${joined}) × 2 × ${rupees(fee)} = ${rupees((pupils - left + joined) * 2 * fee)}` },
        { title: 'Freed pupils', text: `${free} × 4 × ${rupees(fee)} = ${rupees(free * 4 * fee)}` },
        { title: 'Expected, less booked', text: `${rupees(expected)} − ${rupees(booked)} = ${rupees(expected - booked)}` },
      ],
      explanation: `The roll promises ${rupees(expected)}. The books show ${rupees(expected - booked)} less. The auditor asks which pupils have not paid, and whether money was received and not recorded.`,
      answer: expected - booked,
      errors: [
        err(Math.abs(pupils * 4 * fee - free * 4 * fee - booked), 'Used the number of pupils at the start for the whole year.', 'Pupils left and joined at the middle of the year.', true),
        err(expected + free * 4 * fee - booked, 'Forgot the pupils who are free from fees.', 'The governing body approved this, so no fee is expected from them.'),
        err(expected + free * 2 * fee - booked, 'Freed the pupils for two quarters only.', 'They were freed from the fees of all four quarters.'),
        err(Math.abs((pupils - left + joined) * 4 * fee - free * 4 * fee - booked), 'Used the later number of pupils for the whole year.', 'The change came after the second quarter.'),
        err(expected - booked + joined * 2 * fee, 'Counted the new pupils twice.', 'They pay for two quarters, once each.'),
      ],
    };
  },
  check(q) {
    const [fee, pupils, left, joined, free, booked] = [/charges ₹ ([\d,]+) a pupil/, /had ([\d,]+) pupils/, /quarter (\d+) pupils left/, /and (\d+) joined/, /freed (\d+) pupils/, /fee income of ₹ ([\d,]+)/].map((re) => grab(q, re)) as [number, number, number, number, number, number];
    return fee * (4 * pupils + 2 * (joined - left) - 4 * free) - booked;
  },
});

const FEES: Scene[] = [
  scene('Fees booked for Class 7 are those of 38 pupils. The roll of the class shows 45. What does the auditor look at first?', 'The list of approved concessions and the list of unpaid fees', 'These two lists should explain all seven pupils. If they do not, fees may have been taken and not recorded.', ['The marks of the seven pupils in the last examination', 'Looked at something without bearing on the money.', 'Whether a fee is due does not depend on marks.'], ['The salary of the class teacher for the same months', 'Looked at an expense.', 'The gap lies in the income.'], ['The rent paid for the classroom of Class 7', 'Looked at an expense.', 'The gap lies in the income.']),
  scene('A clerk gave 14 pupils a concession of half the fee. The rules reserve this to the principal. What is the finding?', 'The concessions were given without power', 'A concession is income given up. Each one needs a decision by the person whom the rules name.', ['The concessions are in order, as they help pupils', 'Let a good purpose replace the approval.', 'The clerk could also hide fees that were paid in full.'], ['The concessions are too small to be noted', 'Judged by size alone.', 'Acting without power is a weakness of control.'], ['The concessions should be booked as salaries', 'Mixed up income given up and pay.', 'Nobody was paid.']),
  scene('In March parents paid ₹ 4 lakh for the school year that begins in April. How does this stand in the accounts to 31 March?', 'As a liability, for it belongs to the next year', 'The school still has to give the lessons. Fees received in advance are not income of the old year.', ['As income of the year in which it came in', 'Went by the date of the money.', 'Income belongs to the time for which the lessons are given.'], ['As a gift to the school, for it came early', 'Took an advance for a gift.', 'The parents paid for next year’s lessons.'], ['Not at all, since the lessons have not begun', 'Left out money that is in the bank.', 'Cash and the liability both have to be shown.']),
  scene('A few fees of ₹ 90,000 are still unpaid on 31 March. The families moved to another country a year ago and do not reply. What should the auditor ask?', 'Whether the governing body has decided to write them off', 'Fees that will never come are no asset. Writing them off needs the approval of the body that the rules name.', ['Whether the fees of the other pupils can be raised', 'Moved the loss to other people.', 'The question is what this amount is worth.'], ['Whether the amount can stay as an asset for ever', 'Kept a claim that has lost its value.', 'An asset has to be worth its amount.'], ['Whether the cashier could enter them as received', 'Would falsify the books.', 'No money came in.']),
  scene('The counterfoil of receipt 508 shows ₹ 1,200. A parent’s own copy of receipt 508 shows ₹ 12,000. What does this suggest?', 'More was collected than was recorded', 'The copy in the hands of the parent shows what was paid. The difference may have been stolen, so other receipts are tested too.', ['The parent paid less than was recorded', 'Turned the two copies round.', 'The parent’s copy shows the higher amount.'], ['The fee was reduced after it was paid', 'Assumed a harmless reason.', 'A reduction needs an approval and a refund.'], ['The receipt book was printed twice', 'Looked at the paper and not the amounts.', 'Both copies carry the same number and belong together.']),
  scene('Late fines are due from pupils who pay after the 10th. Many paid late, but the books show no fines. Which is the best next step?', 'Ask who may waive a fine, and test some late payments', 'Fines may have been waived with approval, or taken and not recorded. Testing the late payments shows which.', ['Note that fines are too small to be of interest', 'Dropped a sign of missing income.', 'Many small sums add up, and the pattern is odd.'], ['Add the fines to the income without asking', 'Changed the books of the school.', 'The auditor asks and reports. The accounts are the school’s.'], ['Ask the school to stop charging any fines', 'Gave advice on policy.', 'The question is what became of the fines that were due.']),
  scene('A hostel pupil leaves. Before the school pays back the caution money, what should it make sure of?', 'That hostel charges and other dues have been settled', 'The deposit exists to cover unpaid dues and damage. What is still owed is taken off first.', ['That another pupil has taken the same bed', 'Made the refund depend on a stranger.', 'The deposit belongs to the pupil who paid it.'], ['That the pupil passed the last examination', 'Made the refund depend on marks.', 'The deposit has nothing to do with results.'], ['That the money has been booked as income', 'Took a deposit for income.', 'It was a liability from the start.']),
  scene('How does an auditor best test whether all fees of a large school were recorded?', 'By working from the roll of pupils to the fee ledger', 'The roll is kept by teachers and not by the cashier. Starting there finds pupils whose fees are missing.', ['By working from the fee ledger to the bank only', 'Started from what was recorded.', 'A fee that was never recorded cannot be found in this way.'], ['By asking the cashier to confirm the total', 'Asked the person under test.', 'Independent evidence is stronger.'], ['By comparing the fees with the salaries paid', 'Compared two unrelated things.', 'Salaries do not show how many pupils should pay.']),
];
const fees = sceneTemplate({ id: 'U20.a-question-on-fees', conceptId: 'c2', difficulty: 'medium', scenes: FEES, hints: ['Who should have paid, who may excuse a payment, and which year does it belong to?'] });

// ---------------------------------------------------------------- c3

const PLACES = {
  income: { label: 'Income of the year', means: 'Income of the year is what the school has earned by its work in this year, and may use freely.' },
  capital: { label: 'Capital fund', means: 'The capital fund holds what is meant to stay in the school for good, for its general purposes.' },
  named: { label: 'Fund for a named purpose', means: 'A fund for a named purpose holds gifts and grants that may be used only for what the giver has said.' },
  owed: { label: 'Liability', means: 'A liability is money that the school has to pay back, pass on or still earn.' },
} as const;
const places = classifyTemplate({
  id: 'U20.where-does-the-receipt-go',
  conceptId: 'c3',
  difficulty: 'medium',
  cats: PLACES,
  ask: 'Where does this receipt of a school belong in the accounts of the year?',
  conventions: ['The rules of the school say that admission fees and gifts without a purpose go to the capital fund.'],
  hints: ['Has it been earned, does it have to be returned, or did the giver tie it to something?'],
  items: [
    item('Monthly tuition fees for the months of this year', 'income', 'capital', 'The lessons have been given, so the fees have been earned.'),
    item('Fines for books returned late to the library during the year', 'income', 'owed', 'The school may keep and use them.'),
    item('Rent for the school hall, let for a wedding in the holidays of this year', 'income', 'capital', 'It has been earned by letting the hall this year.'),
    item('Admission fees paid by new pupils when they join', 'capital', 'income', 'The rules of this school send them to the fund that stays.'),
    item('A gift of ₹ 5 lakh from an old pupil, who said nothing on its use', 'capital', 'named', 'No purpose was named, and the rules of this school send such gifts to the fund that stays.'),
    item('A gift whose interest shall pay a yearly prize for science', 'named', 'capital', 'The giver tied the gift to the prize.'),
    item('A collection among parents for a new swimming pool, not yet begun', 'named', 'income', 'The parents gave for the pool and for nothing else.'),
    item('A grant from the State for a laboratory, to be spent in the next two years', 'named', 'income', 'The grant is tied to the laboratory. What is not spent has to be explained or returned.'),
    item('Caution money paid by new pupils', 'owed', 'income', 'It is returned when the pupil leaves and all dues have been paid.'),
    item('Fees paid in March for the lessons of the next school year', 'owed', 'income', 'The lessons still have to be given.'),
    item('Income tax taken off the salaries of teachers in March, to be paid over in April', 'owed', 'income', 'The school only passes this money on to the Government.'),
    item('Examination fees collected for the State board and not yet sent on', 'owed', 'income', 'The money belongs to the board.'),
  ],
});

const FUNDS: Fact[] = [
  fact('Caution money of pupils is a liability of the school.', 'Caution money of pupils is income of the school when it comes in.', 'It is paid back when the pupil leaves and nothing is owed.'),
  fact('The auditor compares a grant received with the letter of sanction and with the bank statement.', 'The auditor accepts the amount of a grant from the cashier’s note.', 'The letter shows what was promised and on what terms, and the bank shows what came in.'),
  fact('Money given for a prize fund is invested apart, and only its income pays the prizes.', 'Money given for a prize fund may be added to the general bank account and forgotten.', 'The gift has to last, and the giver may ask what became of it.'),
  fact('Unspent money of a grant for a building is shown as such and not as a surplus.', 'Unspent money of a grant for a building is part of the surplus of the year.', 'It is tied to the building, and may have to go back if nothing is built.'),
  fact('A receipt is issued for each gift, and the auditor compares the receipts with the list of givers.', 'A receipt for a gift is not needed, since the giver expects nothing in return.', 'Without a receipt nobody would notice if a gift went into a private pocket.'),
  fact('Interest earned on the money of a named fund belongs to this fund, unless the giver has said otherwise.', 'Interest earned on the money of a named fund goes to the staff who look after it.', 'The interest follows the purpose of the money that earned it.'),
  fact('A certificate on the use of a grant says that the money was spent for the purpose for which it was given.', 'A certificate on the use of a grant says that the school had a good year.', 'The one who gives public money wants to know that it went where it should.'),
  fact('Gifts in kind, such as computers, are recorded as well as gifts of money.', 'Gifts in kind, such as computers, are kept out of the books, as no money was paid.', 'The school owns them, and what is not recorded can vanish unnoticed.'),
  fact('An amount due from the State as a grant is shown as receivable only when it has been sanctioned.', 'An amount hoped for as a grant is shown as receivable as soon as the school has applied.', 'An application is a wish. The sanction makes it a claim.'),
];
const funds = factTemplate({ id: 'U20.true-of-funds-and-grants', conceptId: 'c3', difficulty: 'easy', about: 'gifts, grants and deposits of a school', facts: FUNDS, hints: ['Whose money is it, and what may it be used for?'] });

const TIED: Scene[] = [
  scene('A school got ₹ 40 lakh for a science block. It used ₹ 12 lakh of it for salaries, because fees came in late. The accounts show the whole grant as spent on the block. What should the auditor do?', 'Report that ₹ 12 lakh was used for another purpose', 'The money is tied. The accounts and any certificate on the use of the grant would be untrue.', ['Accept it, as salaries are needed for science as well', 'Stretched the purpose of the grant.', 'The grant was given for a building.'], ['Accept it, as the fees will come in within some weeks', 'Took a later repair for compliance.', 'The money was used wrongly, and the accounts say something else.'], ['Ask the teachers to return ₹ 12 lakh to the school', 'Turned to the wrong people.', 'They earned their pay. The school misused the grant.']),
  scene('A giver left ₹ 20 lakh, whose interest shall help poor patients. In three years ₹ 4.2 lakh of interest came in, and nothing was paid to patients. What is the main point to raise?', 'The purpose is not being met, and the interest must stay in the fund', 'The trustees have to carry out the wish of the giver. Until then the interest is kept for it.', ['The interest may now be moved to the general income', 'Let time free the money.', 'The purpose does not end because nobody acted on it.'], ['The ₹ 20 lakh should be handed out to patients at once', 'Spent what has to last.', 'Only the interest was meant for the patients.'], ['Nothing is wrong, as no money has been lost', 'Looked only at safety.', 'The gift was made to help, and it helps nobody.']),
  scene('The caution money of a school stands at ₹ 18 lakh. By the roll, 600 pupils have each paid ₹ 2,500. What does the auditor ask?', 'To whom the other ₹ 3 lakh belongs', '600 × ₹ 2,500 = ₹ 15 lakh. The rest may be owed to pupils who left and were never repaid.', ['Why ₹ 3 lakh of caution money is missing', 'Turned the difference round.', 'More stands in the books than the roll explains.'], ['When the ₹ 18 lakh will be moved to income', 'Took a deposit for income.', 'It is owed to pupils, present and past.'], ['Whether the deposit can be raised for all', 'Asked a question of policy.', 'The difference in the books is the point.']),
  scene('A State pays 80% of the approved salaries of a school as a grant. The school claimed for 25 teachers, but the attendance register shows 22. What does this mean?', 'Too much was claimed, and it may have to be repaid', 'The claim rests on people who did not work there. The auditor traces the three names through appointment, attendance and bank.', ['Too little was claimed, as 25 teachers are needed', 'Mixed up need and fact.', 'The grant pays for teachers who are there.'], ['Nothing, as attendance is a matter for the principal', 'Looked away from a sign of false names.', 'The register is evidence for the claim.'], ['The grant must be shown as a loan from the State', 'Changed the kind of the money.', 'It stays a grant. The question is how much was due.']),
  scene('Computers worth ₹ 9 lakh were given to a school by a company. They are in use, but the books do not mention them. What should the auditor ask for?', 'An entry at a fair value, and a line in the asset register', 'The school owns them. Recorded and marked, they can be counted each year.', ['No entry, as the school has paid nothing for them', 'Took payment for the condition of an asset.', 'What the school owns has to be on record.'], ['An entry as fee income, as they serve the pupils', 'Took a gift for a fee.', 'No pupil has paid for them.'], ['A return of the computers, as gifts are not allowed', 'Invented a ban.', 'A school may accept gifts and has to record them.']),
  scene('In its accounts a hospital trust shows “Grant receivable ₹ 60 lakh”. The file holds only its own letter of application. What is right?', 'Take it out, as no grant has been sanctioned', 'An application gives no claim. When the sanction comes, the grant is recorded on its terms.', ['Leave it, as the State has always paid before', 'Took habit for a right.', 'Each grant needs its own sanction.'], ['Leave half of it, as this is a careful estimate', 'Halved what does not exist.', 'There is no claim of any size.'], ['Show it as a gift from the staff of the trust', 'Named a wrong giver.', 'Nobody has given anything yet.']),
  scene('A school collected ₹ 7 lakh for flood victims and paid out ₹ 6.4 lakh to a relief body. In the accounts, ₹ 60,000 appears as “other income”. What does the auditor say?', 'It is still owed to the purpose of the collection', 'People gave for the victims. The rest has to be paid over, or used as the givers would wish.', ['It is a fair reward for the work of collecting', 'Gave the school a share.', 'Nobody told the givers that a part would be kept.'], ['It is income, as the collection has now ended', 'Let the end of the collection change the purpose.', 'The money stays tied until it is spent as promised.'], ['It is a cost, as the school paid out ₹ 6.4 lakh', 'Mixed up the two sides.', 'Money that was not paid out is no cost.']),
  scene('A school wants a certificate that a grant of ₹ 25 lakh was used as intended. Bills for ₹ 25 lakh are on file, but ₹ 5 lakh of them are dated before the grant was sanctioned. What should be done first?', 'Read in the sanction whether earlier spending may be covered', 'The terms of the grant decide. If they do not allow it, the certificate may cover ₹ 20 lakh at most.', ['Sign, since the bills add up to the right amount', 'Looked only at the total.', 'A bill counts only if the terms allow it.'], ['Refuse, as an auditor may not sign certificates', 'Went too far.', 'Such certificates are a normal task, if evidence is there.'], ['Change the dates, so that all bills fit the grant', 'Would forge evidence.', 'Dates state facts and may not be altered.']),
];
const tied = sceneTemplate({ id: 'U20.money-with-a-purpose', conceptId: 'c3', difficulty: 'complex', scenes: TIED, hints: ['Who gave the money, on what terms, and what became of it?'] });

// ---------------------------------------------------------------- c4

const tests = matchTemplate({
  id: 'U20.match-item-and-test',
  conceptId: 'c4',
  difficulty: 'easy',
  intro: 'Match each item in the accounts of a school or hospital with the audit test that suits it best.',
  heads: ['Item', 'Audit test'],
  hints: ['Which test would find the mistake that is typical of this item?'],
  pairs: [
    ['Salaries of teachers', 'Compare the pay sheet with appointment letters and the attendance register'],
    ['Library books', 'Pick titles from the accession register and look for them on the shelves'],
    ['Glass and chemicals of the laboratory', 'Compare the stock register with a count, and ask about breakages'],
    ['Sports goods issued', 'Compare the issues with the requests signed by the games teacher'],
    ['A new hospital wing', 'Read the tenders, the approval and the architect’s certificates of the work done'],
    ['Donated equipment', 'Compare the letters of the givers with the asset register'],
    ['Investments of the endowment', 'See the certificates, and work out the interest that should have come in'],
    ['Medicines in the store', 'Count them, and look at the dates on the packs'],
  ],
});

const SPEND: Fact[] = [
  fact('Large purchases of a hospital go through tenders, and the auditor asks why if the lowest was not taken.', 'Large purchases of a hospital need no tenders, since health comes before cost.', 'A dearer offer can be right, but the reason has to be on file.'),
  fact('A new wing of a school is an asset and not an expense of the year.', 'A new wing of a school is an expense of the year in which it is paid.', 'It will serve for many years, so its cost is spread by depreciation.'),
  fact('The pay sheet of a school is compared with the attendance register and the bank transfers.', 'The pay sheet of a school is accepted when the principal has signed it.', 'Names of people who do not work there are the typical fraud with salaries.'),
  fact('Amounts taken off salaries for provident fund and tax are to be paid over in time.', 'Amounts taken off salaries for provident fund and tax may be used by the school as a loan.', 'The money belongs to the staff and to the Government. Delay costs interest and penalties.'),
  fact('Medicines that have passed their date have no value in the stock of a hospital.', 'Medicines that have passed their date are valued at cost in the stock of a hospital.', 'They may not be given to patients or sold.'),
  fact('Library books of a school are counted against the register from time to time, and losses are approved.', 'Library books of a school are never counted, as books cannot be valued.', 'Without a count nobody knows what has been lost.'),
  fact('Repairs of a hospital’s beds are an expense, while new beds are an asset.', 'Repairs of a hospital’s beds and new beds are both assets.', 'A repair keeps what is there. New beds add something that lasts for years.'),
  fact('Stores of a hospital are issued against a written request from the ward.', 'Stores of a hospital are open to all wards, so that no time is lost by writing.', 'The requests show who took what, and allow the auditor to compare use with the number of patients.'),
  fact('If a school owns land given by the State, the auditor reads the conditions of the gift.', 'If a school owns land given by the State, it may sell it like any other asset.', 'Such land is often tied to its use as a school.'),
];
const spend = factTemplate({ id: 'U20.true-of-expenses-and-assets', conceptId: 'c4', difficulty: 'medium', about: 'the expenses and assets of schools and hospitals', facts: SPEND, hints: ['Is it needed, approved, really there, and in the right year?'] });

const SPENT: Scene[] = [
  scene('Three teachers on the pay sheet of a school have the same bank account number. The clerk says that they are sisters. What does the auditor do?', 'Trace the three through appointment, attendance and tax numbers', 'One account for several names is the typical sign of invented staff. The records of others show whether the three exist.', ['Accept the answer, since sisters often share an account', 'Accepted the word of the person who prepares the pay sheet.', 'The story has to be tested.'], ['Ask the clerk to open two more accounts for them', 'Repaired the form.', 'The question is whether the three people exist.'], ['Raise the pay of the three, as they share one account', 'Drew a strange conclusion.', 'Pay depends on work and the contract.']),
  scene('A hospital bought a scanner for ₹ 3.2 crore from the dearest of four bidders. The file holds the four bids and nothing else. What does the auditor ask for?', 'The reasons for the choice, and who approved it', 'The dearest may be the best. Then a comparison and a decision by the right body should be on file.', ['The return of the scanner to the seller', 'Judged before knowing the facts.', 'First the reason for the choice has to be found.'], ['A discount from each of the three other bidders', 'Turned to firms that sold nothing.', 'Only the chosen firm has a contract.'], ['The names of patients who will use it', 'Asked for something without bearing.', 'The choice of the seller is in question.']),
  scene('A school’s stock of laboratory glass fell by ₹ 1.6 lakh in the year. The register shows breakages of ₹ 30,000. What should follow?', 'An explanation of the rest, and its approval', '₹ 1.3 lakh is not explained. It may be unrecorded breakage or theft.', ['An entry of the full ₹ 1.6 lakh as breakage', 'Guessed the reason for the gap.', 'Only ₹ 30,000 is on record as broken.'], ['A purchase of new glass, to make up the gap', 'Hid the gap by buying.', 'The loss still has to be explained.'], ['No action, as glass is bound to break in time', 'Took a general truth for evidence.', 'Broken glass should be on the register.']),
  scene('A hospital charged ₹ 85 lakh for a new operating theatre to “Repairs”. What is the effect on the accounts?', 'The surplus and the assets are both too low', 'The theatre will serve for years. Only its depreciation belongs to this year.', ['The surplus and the assets are both too high', 'Turned the effect round.', 'A cost that is too large makes the surplus smaller.'], ['The surplus is right, but the assets are too low', 'Saw only one side.', 'The large expense stands in the surplus of the year.'], ['There is no effect, as the money was really paid', 'Looked only at the payment.', 'Where the payment is booked changes both figures.']),
  scene('A hospital buys most of its medicines from a firm that belongs to the wife of its superintendent. Prices are 15% above those of other sellers. What is the auditor’s concern?', 'A conflict of interest at the hospital’s cost', 'The auditor asks who chose the seller, whether the interest was disclosed, and whether other offers were invited.', ['None, as medicines should come from a known firm', 'Took a family tie for quality.', 'The higher price shows why the tie matters.'], ['The low profit of the firm that sells the medicines', 'Looked at the other side.', 'The hospital is the client.'], ['The medicines, which must be of bad quality', 'Jumped to a conclusion.', 'The price and the choice of the seller are the facts at hand.']),
  scene('Provident fund taken off the salaries of a school since September has not been paid over by March. The money lies in the school’s bank account. What is right?', 'Show it as a liability, and report the delay', 'The money is owed. The delay breaks the law and may cost interest and damages.', ['Show it as income, as the school still has it', 'Took money of others for income.', 'It was taken from the staff for a purpose.'], ['Show nothing, as it will be paid sooner or later', 'Left out a debt.', 'On 31 March the amount is owed.'], ['Show it as a gift of the staff to the school', 'Invented a gift.', 'The staff did not agree to give it away.']),
  scene('A school gave its bus to a trustee for private trips on 40 days. The trustee paid nothing. What does the auditor do?', 'Report it to the governing body, with the cost to the school', 'The property of a charity serves its purpose. A benefit to a trustee is a serious matter, also for its tax position.', ['Accept it, as trustees work without pay', 'Set one thing off against the other.', 'If a trustee is to be paid, the deed and the board must allow it.'], ['Accept it, as the bus stands idle on some days', 'Looked only at whether it was free.', 'Fuel and wear cost money all the same.'], ['Enter a gain, as the bus was put to more use', 'Saw a gain without any money.', 'The school bore the cost and received nothing.']),
  scene('A count finds 11,400 books in a school library. The register lists 12,150, and no loss has been reported since 2015. What is the best advice?', 'Trace the loans, have the loss approved, count yearly', 'Some books are lent out. For the rest the governing body decides, and yearly counts stop the gap from growing.', ['Buy 750 books, so that the register is right again', 'Hid the loss by buying.', 'It would cost money and explain nothing.'], ['Strike 750 lines from the register at random', 'Falsified the register.', 'Each missing title has to be known.'], ['Close the library, so that no more books are lost', 'Went much too far.', 'The library serves the pupils. Its control is weak.']),
];
const spent = sceneTemplate({ id: 'U20.spending-under-the-lens', conceptId: 'c4', difficulty: 'complex', scenes: SPENT, hints: ['Did the school or hospital really get this, with approval, and is it in the right place?'] });

export const schoolTemplates = asTwoMarks(start, papers, roll, fees, places, funds, tied, tests, spend, spent);
