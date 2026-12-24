/** U22 templates, second part: local bodies and who audits them (c5), the kinds of public audit (c6), and their revenue, grants and spending (c7). Roles as in the Regulations on Audit and Accounts, 2020 of the Comptroller and Auditor General. */
import { RUPEES, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, figureTemplate, item, matchTemplate, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './U01.shared';

const TOWNS = ['Ambagaon', 'Belapuri', 'Chandwadi', 'Devipur', 'Kesarpur'] as const;

// ---------------------------------------------------------------- c5

const roles = matchTemplate({
  id: 'U22.match-body-and-role',
  conceptId: 'c5',
  difficulty: 'easy',
  intro: 'Match each body with its place or task.',
  heads: ['Body', 'Place or task'],
  hints: ['Village or town? Running a place, making its law, or auditing it?'],
  pairs: [
    ['Gram Panchayat', 'Looks after the affairs of a village'],
    ['Panchayat Samiti', 'Stands between the villages and the district'],
    ['Zilla Parishad', 'Looks after rural matters of a whole district'],
    ['Nagar Panchayat', 'Runs an area that is changing from village to town'],
    ['Municipal Corporation', 'Runs a large city'],
    ['Municipal Council', 'Runs a smaller town'],
    ['Legislature of the State', 'Makes the law on the accounts and audit of local bodies'],
    ['Local fund auditor', 'Audits, as an officer of the State, the accounts of local bodies in most States'],
    ['Comptroller and Auditor General of India', 'Gives technical guidance and support to the audit of local bodies'],
    ['Registrar of Co-operative Societies', 'Registers societies and has them audited under the Act of 1912'],
  ],
});

const LOCAL: Fact[] = [
  fact('The Constitution leaves it to the State legislatures to make rules on the accounts and audit of local bodies.', 'The Constitution lets each local body decide for itself whether it is audited.', 'Articles 243J and 243Z say so for panchayats and municipalities. Hence the rules differ from State to State.'),
  fact('In most States, the local fund auditor, an officer of the State, audits the local bodies.', 'In all States, the mayor chooses the auditor of the local body from the councillors.', 'Those who govern a body cannot be its judges.'),
  fact('In some States, an officer of the Comptroller and Auditor General, the Examiner of Local Fund Accounts, audits the local bodies.', 'In no State does an officer of the Comptroller and Auditor General audit local bodies.', 'The Regulations of 2020 describe both ways.'),
  fact('Technical guidance by the Comptroller and Auditor General includes test checks and the training of local auditors.', 'Technical guidance by the Comptroller and Auditor General means that local auditors are no longer needed.', 'The guidance is meant to make their work better, not to replace it.'),
  fact('A test check by the Accountant General under technical guidance is, as a rule, no certificate on the accounts of a local body.', 'A test check by the Accountant General under technical guidance certifies the accounts of a local body as true and fair.', 'The Regulations of 2020 leave the certificate out, unless something else has been agreed.'),
  fact('The Comptroller and Auditor General may audit a local body that is financed by grants or loans, as the Act of 1971 lays down.', 'The Comptroller and Auditor General may never audit a local body, however much it receives in grants.', 'Section 14 of that Act follows public money to the body that spends it.'),
  fact('Serious irregularities that a local fund auditor finds are to be reported to the Accountant General where technical guidance applies.', 'Serious irregularities that a local fund auditor finds are to be kept out of all reports.', 'The higher auditor can then see whether the same fault turns up elsewhere.'),
  fact('Panchayats and municipalities have had a place of their own in the Constitution since the 73rd and 74th Amendments.', 'Panchayats and municipalities have had a place of their own in the Constitution since the 53rd and 54th Amendments.', 'The two Amendments added Parts IX and IXA.'),
  fact('The auditor of a local body reads the State law, the financial rules and the resolutions of the council.', 'The auditor of a local body needs to read only the Companies Act, 2013.', 'A local body is no company. Its powers come from the law of the State.'),
];
const local = statementsTemplate({ id: 'U22.statements-on-local-audit', conceptId: 'c5', difficulty: 'complex', about: 'the audit of local bodies', facts: LOCAL, hints: ['Who makes the law, who audits, and who only guides?'] });

// ---------------------------------------------------------------- c6

const KINDS = {
  financial: { label: 'Financial audit', means: 'A financial audit asks whether the accounts are free from material misstatement.' },
  regular: { label: 'Audit of regularity', means: 'An audit of regularity asks whether laws, rules and sanctions were kept.' },
  proper: { label: 'Audit of propriety', means: 'An audit of propriety asks whether spending was wise and free of private benefit, even if each rule was kept.' },
  perform: { label: 'Performance audit', means: 'A performance audit asks whether a scheme reached its aims, with little cost and good use of its means.' },
} as const;
const kinds = classifyTemplate({
  id: 'U22.which-kind-of-public-audit',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: KINDS,
  ask: 'To which kind of audit does this question belong above all?',
  hints: ['Is it about the figures, the rules, good sense in spending, or results?'],
  items: [
    item('Do the yearly accounts of the municipality show all its loans?', 'financial', 'regular', 'It is about whether the accounts are complete.'),
    item('Is the balance of the bank account in the books of the town the same as that of the bank?', 'financial', 'proper', 'It is about the correctness of a figure in the accounts.'),
    item('Does the balance sheet of the city show its water works at the right amount?', 'financial', 'perform', 'It is about a value in the accounts.'),
    item('Was the payment for the drain sanctioned by the officer whom the rules name?', 'regular', 'proper', 'It asks whether a rule on sanctions was kept.'),
    item('Did the panchayat call for tenders, as its rules demand above ₹ 5 lakh?', 'regular', 'perform', 'It asks whether a written rule was kept.'),
    item('Was the money spent under the head for which the council had voted it?', 'regular', 'financial', 'Spending has to stay within what was voted, and that is a rule.'),
    item('The mayor followed each rule and bought a car for ₹ 95 lakh for short trips in a small town. Was this wise?', 'proper', 'regular', 'All rules were kept. The question is whether public money was spent with care.'),
    item('A new road was sanctioned in due form, but leads only to the farmhouse of a councillor. Does it serve the public?', 'proper', 'regular', 'Public money may not bring a benefit to one person.'),
    item('Two weeks before the old lamps were due for a free change by the maker, the town paid for new ones, with all sanctions. Would a careful person have done so?', 'proper', 'financial', 'Whether a careful person would spend own money in this way is the classic test.'),
    item('Did the vaccination scheme lower the number of cases in the district?', 'perform', 'financial', 'It asks whether the aim was reached.'),
    item('Do the ten new buses carry as many people as was planned?', 'perform', 'proper', 'It compares the result with the plan.'),
    item('Is the cost of cleaning a street higher than in towns of the same size, for the same result?', 'perform', 'regular', 'It asks how well the means are used.'),
  ],
});

const ES = {
  economy: { label: 'Economy', means: 'Economy is about keeping the cost of what is bought low, with the right quality.' },
  efficiency: { label: 'Efficiency', means: 'Efficiency is about getting the most out of what has been bought.' },
  effect: { label: 'Effectiveness', means: 'Effectiveness is about reaching the aim of the scheme.' },
  rules: { label: 'None of these, as a rule was broken', means: 'A broken rule belongs to the audit of regularity.' },
} as const;
const threeEs = classifyTemplate({
  id: 'U22.which-e-was-missed',
  conceptId: 'c6',
  difficulty: 'medium',
  cats: ES,
  ask: 'Which of the three aims of a performance audit was missed above all?',
  hints: ['Was the price too high, the use too poor, or the aim not reached? Or was it a breach of rules?'],
  items: [
    item('A town paid ₹ 900 for each school bag. Bags of the same kind cost ₹ 550 in the neighbouring town.', 'economy', 'efficiency', 'The same thing could have been bought for less.'),
    item('A panchayat bought cement in small lots at the retail price, though it knew the need for the whole year.', 'economy', 'effect', 'One large order would have cost less.'),
    item('A council rents 12 rooms at a high rent, while similar rooms next door are offered for half.', 'economy', 'efficiency', 'The price of what is used is too high.'),
    item('Four dust carts were bought at a good price. Three of them stand idle each day.', 'efficiency', 'economy', 'The price was right. The carts are not put to use.'),
    item('Thirty clerks issue 60 certificates a day. In a similar office ten clerks issue as many.', 'efficiency', 'economy', 'The same result takes three times as many people.'),
    item('Two thirds of the water that a town pumps is lost through leaks in its pipes.', 'efficiency', 'effect', 'Much goes in, and little comes out.'),
    item('A town trained 500 young people as tailors at low cost and in full classes, so that they find work. A year later, nine of them have found any.', 'effect', 'efficiency', 'The courses were cheap and full, but the aim was work.'),
    item('Toilets were built at a fair price and in time. The villagers still go to the fields, as there is no water.', 'effect', 'economy', 'The aim was that people use them.'),
    item('A campaign against dengue reached each house as planned, with few staff. The number of cases stayed the same.', 'effect', 'efficiency', 'The aim was fewer cases.'),
    item('An officer signed a contract of ₹ 40 lakh, though the officer’s power ends at ₹ 10 lakh. Price and work are good.', 'rules', 'economy', 'Price and work are good. The fault lies in the missing power.'),
    item('Money voted for a school roof paid for a good and cheap bus shelter that many people use.', 'rules', 'effect', 'The shelter is cheap and useful, but the council had voted the money for something else.'),
    item('A useful bridge was built in time and at a low price by a firm that was chosen without the tender that the rules demand.', 'rules', 'economy', 'The result is good. The tender was left out.'),
  ],
});

// ---------------------------------------------------------------- c7

const records = matchTemplate({
  id: 'U22.match-area-and-check',
  conceptId: 'c7',
  difficulty: 'easy',
  intro: 'Match each area of a local body with the check that suits it best.',
  heads: ['Area', 'Check'],
  hints: ['Which record would show the fault that is typical of this area?'],
  pairs: [
    ['Property tax', 'Compare the list of buildings with the bills, and look for new houses without a bill'],
    ['Market fees', 'Compare the counterfoils of the tickets with the stalls and the cash paid in'],
    ['Casual labour on a road', 'Compare the attendance sheets with the bank accounts and with visits to the site'],
    ['Grant for a scheme', 'Compare the sanction, the bills and the certificate on its use'],
    ['Building of a drain', 'Compare the tender, the measurement book and the bills of the contractor'],
    ['Waivers of tax', 'Look for the decision of the authority and the reason in each case'],
    ['Street lamps in store', 'Count them, and compare the issues with the places where lamps were changed'],
    ['Rent of municipal shops', 'Compare the leases with the rent received and the rent still owed'],
  ],
});

const tax = figureTemplate({
  id: 'U22.tax-that-is-not-accounted-for',
  conceptId: 'c7',
  difficulty: 'medium',
  format: RUPEES,
  build(rng) {
    const [old, due] = [100_000 * rng.int(8, 30), 100_000 * rng.int(60, 180)];
    const waived = 10_000 * rng.int(10, 60);
    const paid = Math.round((due * rng.pick([0.7, 0.75, 0.8, 0.85])) / 10_000) * 10_000;
    const should = old + due - waived - paid;
    const gap = 10_000 * rng.int(8, 45);
    const list = should - gap;
    if (list <= 0 || gap === waived) return null;
    return {
      text: `The town of ${rng.pick(TOWNS)} keeps a register of its property tax. The auditor draws up the table. Each house owner on the list of unpaid tax has been confirmed. How much tax is neither paid in, nor waived, nor on the list?`,
      tables: [{ head: ['Property tax', 'Amount'], rows: [
        ['Unpaid on 1 April', rupees(old)],
        ['Charged for the year', rupees(due)],
        ['Waived with approval', rupees(waived)],
        ['Paid in to the treasury', rupees(paid)],
        ['List of unpaid tax on 31 March', rupees(list)],
      ] }],
      hints: ['How much should still be unpaid on 31 March?', 'Compare this with the list.'],
      working: [
        { title: 'Should be unpaid', text: `${rupees(old)} + ${rupees(due)} − ${rupees(waived)} − ${rupees(paid)} = ${rupees(should)}` },
        { title: 'Less the list', text: `${rupees(should)} − ${rupees(list)} = ${rupees(gap)}` },
      ],
      explanation: `${rupees(gap)} is not accounted for. Owners may have paid a collector who kept the money, or tax was dropped without approval.`,
      answer: gap,
      errors: [
        err(gap + waived, 'Left out the tax that was waived.', 'It was waived with approval, so nobody owes it any more.', true),
        err(Math.abs(gap - old), 'Left out the tax unpaid at the start.', 'It is still owed until it is paid or waived.'),
        err(should, 'Stopped at the amount that should be unpaid.', 'A part of it is explained by the list.'),
        err(Math.abs(gap - waived), 'Took off the waived tax twice.', 'It is taken off once.'),
      ],
    };
  },
  check: (q) => val(q, 'Unpaid on 1 April') + val(q, 'Charged for the year') - val(q, 'Waived with approval') - val(q, 'Paid in to the treasury') - val(q, 'List of unpaid tax on 31 March'),
});

const grant = figureTemplate({
  id: 'U22.what-is-left-of-the-grant',
  conceptId: 'c7',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const got = 100_000 * rng.int(40, 90);
    const interest = 10_000 * rng.int(8, 30);
    const works = 100_000 * rng.int(20, 34);
    const [ahead, car, before] = [100_000 * rng.int(3, 8), 100_000 * rng.int(4, 9), 10_000 * rng.int(15, 38)];
    if (new Set([ahead, car, before]).size < 3 || got - works - ahead - car - before <= 100_000) return null;
    const answer = got + interest - works;
    return {
      text: `The panchayat of ${rng.pick(TOWNS)} received ${rupees(got)} from the State to build village wells. By the terms, only work done on the wells after the sanction counts as use of the grant, and interest earned on it is added to it. The accounts charge to the grant what the table shows. How much of the grant, with interest, has to be shown as unspent on 31 March?`,
      tables: [{ head: ['Item', 'Amount'], rows: [
        ['Interest earned on the grant', rupees(interest)],
        ['Wells: work done and measured after the sanction', rupees(works)],
        ['Paid to the contractor in advance, work not yet done', rupees(ahead)],
        ['Car for the office', rupees(car)],
        ['A well finished before the sanction', rupees(before)],
      ] }],
      hints: ['Which of the payments count as use under the terms?', 'Do not forget what the money earned.'],
      working: [
        { title: 'Available', text: `${rupees(got)} + ${rupees(interest)} = ${rupees(got + interest)}` },
        { title: 'Used as agreed', text: `Only the work done after the sanction: ${rupees(works)}` },
        { title: 'Unspent', text: `${rupees(got + interest)} − ${rupees(works)} = ${rupees(answer)}` },
      ],
      explanation: `Under these terms ${rupees(answer)} is unspent. The advance counts when the work has been done. The car and the earlier well may not be charged to the grant at all, so the panchayat has to put this money back.`,
      answer,
      errors: [
        err(answer - ahead, 'Counted the advance as use of the grant.', 'The work has not been done yet.', true),
        err(answer - interest, 'Left out the interest.', 'By the terms it is added to the grant.'),
        err(answer + car + before, 'Added the money that has to be put back.', 'The car and the earlier well were never taken off here, so nothing has to be added for them.'),
        err(answer + ahead, 'Took the advance off the work done.', 'The table gives the work done and the advance as two separate amounts.'),
        err(answer - ahead - car - before, 'Took off all that the accounts charge to the grant.', 'The terms decide what counts, and not the books.'),
      ],
    };
  },
  check: (q) => Number(/received ₹ ([\d,]+) from/.exec(q.prompt.text)![1]!.replace(/,/g, '')) + val(q, 'Interest earned on the grant') - val(q, 'Wells: work done and measured after the sanction'),
});

const TOWN: Scene[] = [
  scene('The attendance sheets for a road show 80 labourers a day in July. On a visit without notice the auditor counts 31. The sheet of that day again shows 80. What should be done first?', 'Trace the 80 names to bank accounts, addresses and job cards', 'Names of people who do not exist, or never came, are the classic fraud with casual labour.', ['Take an average of 80 and 31, and accept 55 labourers', 'Split the difference.', 'The number present is a fact and no matter of balance.'], ['Ask the contractor for more labourers on the next visit', 'Helped to dress up the site.', 'The question is who was paid in July.'], ['Accept the sheets, since July is a month of heavy rain', 'Supplied an excuse.', 'Rain would explain fewer names, not more.']),
  scene('A city waived ₹ 2.3 crore of property tax under a “relief scheme”. Forty of the largest waivers went to companies owned by three families. What does the auditor test?', 'Whether each waiver met the terms and was approved', 'A waiver is public income given up. The auditor compares the terms of the scheme, the applications and the power to approve.', ['Whether the three families are pleased with the city', 'Asked those who gained.', 'Their view says nothing on the terms.'], ['Whether tax should be given up in all other cases', 'Asked a question of policy.', 'The council decides on that.'], ['Whether the companies made a profit in that year', 'Looked at one possible term only.', 'The terms of the scheme decide which facts matter.']),
  scene('A town got ₹ 6 crore for a hospital. The certificate on the use of the grant says “fully spent”. The auditor finds that ₹ 4 crore lies in a fixed deposit of the town. What follows?', 'The certificate is untrue and has to be corrected', 'Money in a deposit has not been used. The one who gave the grant decides on the next step.', ['The certificate is right, as the money is still safe', 'Took safe for spent.', 'It says that the money was used.'], ['The certificate is right, if the interest is high', 'Looked at the gain.', 'The grant was given for a hospital.'], ['The deposit should be moved to another bank at once', 'Looked at the bank.', 'The false statement is the point.']),
  scene('A bridge of ₹ 90 lakh was cut into nine contracts of ₹ 10 lakh each, all given to one firm. The rules demand an open tender above ₹ 10 lakh. What does the auditor report?', 'The work was split to avoid the tender', 'It is one bridge. The limit applies to the whole work, so the rule was got round.', ['Nothing, as each contract is within the limit', 'Looked at each contract alone.', 'All nine belong to one work and one firm.'], ['The firm should have got only one of the nine contracts', 'Missed the point.', 'The whole work needed a tender.'], ['The limit should be raised to ₹ 90 lakh', 'Wanted to change the rule.', 'The auditor measures against the rule in force.']),
  scene('The council voted ₹ 25 lakh for park benches. The officer spent ₹ 24 lakh on them in the last week of March, though there is no place to put half of them. All sanctions are in order. What can the auditor criticise?', 'The spending as a breach of propriety', 'The rules were kept. Yet a careful person would not buy what cannot be used, only to use up the money.', ['The spending as going beyond the vote', 'Misread the figures.', '₹ 24 lakh is within ₹ 25 lakh.'], ['The accounts as materially misstated', 'Mixed up figures and conduct.', 'The benches were bought and paid for as shown.'], ['Nothing, as each sanction is in order', 'Stopped at the rules.', 'Audit of public money also asks whether it was spent with care.']),
  scene('Aerial pictures of a town show 6,200 buildings. The tax register lists 4,900. What is the best use that the auditor can make of this?', 'Trace the difference, and report income that is not claimed', 'The pictures are independent of the tax office. Some buildings may be exempt. The rest should be billed.', ['Add 1,300 bills to the accounts of the town for the year', 'Took each building for a taxpayer.', 'Schools or temples may be exempt, and the town issues the bills.'], ['Ignore the pictures, as they were not made for the audit', 'Threw good evidence away.', 'Independent evidence is worth more than the town’s own list.'], ['Ask the town to take down the 1,300 buildings', 'Went far beyond an audit.', 'The point is the missing tax.']),
  scene('A new water plant cost 5% less than planned and works at 20% of its capacity, since the pipes to the houses were never laid. On what should the report dwell?', 'On the plant’s poor use and the aim that was missed', 'Homes were meant to get water. The saving in cost does not make up for that.', ['On the saving of 5%, which other towns should copy', 'Praised the smallest point.', 'A cheap plant that brings no water is a poor result.'], ['On the 80% that is kept in reserve for later years', 'Turned a failure into foresight.', 'Nobody planned the plant to stand idle.'], ['On the accounts, which must be wrong in some place', 'Drew a wrong conclusion.', 'The figures may be right although the result is poor.']),
  scene('Objections of the auditors of a panchayat from the last six years are still open. Each year the reply is “under examination”. What should the present auditor do?', 'List them by age and amount, and report the lack of action', 'An audit helps only if somebody acts on it. The list shows the council and the State where nobody did.', ['Drop them, as they are older than one year', 'Let time settle them.', 'The losses and the breaches are still there.'], ['Repeat the audits of all six years from the start', 'Doubled finished work.', 'The findings exist. What is missing is action.'], ['Accept the reply, as an examination takes its time', 'Accepted an empty answer.', 'Six years with the same words show that nothing is done.']),
  scene('A panchayat took ₹ 11 lakh out of a grant for drinking water to pay its electricity bill. It plans to put the money back when taxes come in. What does the auditor write?', 'Grant money was used for another purpose', 'The grant is tied to drinking water. A plan to put money back does not make the use right, and people waited for their water.', ['Nothing, as the money will be put back soon', 'Took a plan for a repayment.', 'The money was used wrongly on the day it was spent.'], ['The electricity bill should not have been paid', 'Looked at the wrong end.', 'The bill was due. It should have been paid out of free income.'], ['The grant was too small for the panchayat', 'Asked a question of policy.', 'The size of the grant does not change its terms.']),
  scene('The contractor of a road was paid for 4.0 km. The auditor walks along the road with a tape and measures 3.4 km. The measurement book, signed by the engineer, says 4.0 km. What follows?', 'The entry in the book is untrue, and 0.6 km was overpaid', 'The road itself is the best evidence. The auditor reports the loss, and asks who signed without measuring.', ['The book is right, as an engineer has signed it', 'Put a signature above the facts.', 'The road can be measured again by anybody.'], ['The road should be made longer by 0.6 km at once', 'Gave an order in place of a report.', 'What to do now is for the council and the State.'], ['The tape should be replaced, as roads do not shrink', 'Doubted the evidence without a reason.', 'A second measurement would settle such a doubt.']),
  scene('The rent of 60 municipal shops was fixed in 1998. The leases let the town raise it every three years, but nobody has done so. All rents are paid in time. What does the auditor bring up?', 'Income given up for years, as rents were never raised', 'The leases allow a rise. The auditor compares the rents with those of similar shops and asks why nobody acted.', ['Nothing, as each rent is paid in time and in full', 'Compared the rent with the old lease only.', 'The lease also gives a right that was not used.'], ['The shops, which the town should sell without delay', 'Gave business advice.', 'Whether to sell is for the council.'], ['The tenants, who should have offered to pay more', 'Blamed the wrong side.', 'It was for the town to act.']),
  scene('A town keeps its books on the cash basis. Bills of ₹ 1.8 crore for finished works were held back in March, and the year closed with a “surplus” of ₹ 40 lakh. What should the readers of the accounts learn?', 'That unpaid bills are larger than the surplus shown', 'On the cash basis a bill leaves no trace until it is paid. A list of unpaid bills shows the true position.', ['That the town had a good year with money to spare', 'Read the surplus at its face value.', 'The bills are owed and will be paid out of next year’s money.'], ['That the works were never done, as nobody was paid', 'Took a missing payment for missing work.', 'The works are finished. The bills were held back.'], ['That the contractors have given up their claims', 'Invented a waiver.', 'Nothing says that they gave up anything.']),
];
const town = sceneTemplate({ id: 'U22.public-money-in-cases', conceptId: 'c7', difficulty: 'complex', scenes: TOWN, hints: ['Whose money is it, was it used as decided, and who checks the paper against the ground?'] });

export const localTemplates = asTwoMarks(roles, local, kinds, threeEs, records, tax, grant, town);
