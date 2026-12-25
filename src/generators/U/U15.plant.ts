/** U15 templates, second part: property, plant and equipment: cost and title (c5), depreciation, revaluation and disposal (c6), physical checks, ownership and benami property (c7). */
import type { McqQuestion } from '@/content/types';
import { RUPEES, money, rupees, val } from '../C/costing.shared';
import { asTwoMarks, classifyTemplate, err, fact, factTemplate, figureTemplate, item, scene, sceneTemplate, statementsTemplate, COMPANIES, type Fact, type Scene } from './U01.shared';
import { ASSERTIONS } from './U15.stock';

const K = 10_000;

// ---------------------------------------------------------------- c5

const capital = classifyTemplate({
  id: 'U15.asset-or-expense',
  conceptId: 'c5',
  difficulty: 'easy',
  cats: {
    asset: { label: 'Part of the cost of the asset', means: 'The cost of an asset holds all that brings it to its place and into working condition for its use.' },
    expense: { label: 'Expense of the year', means: 'Day-to-day servicing and costs that do not bring the asset into working condition are expenses.' },
    prepaid: { label: 'Prepaid expense, spread over the years it covers', means: 'A payment for services of later years is prepaid and becomes an expense year by year.' },
    claim: { label: 'Neither: an amount recoverable from someone else', means: 'What the client gets back, such as a tax credit, is a receivable and no cost.' },
  },
  ask: 'How should the auditor expect this amount to be treated under AS 10?',
  hints: ['Did the amount help to bring the asset into the condition in which it can be used?'],
  items: [
    item('Freight paid to bring a new press to the factory', 'asset', 'expense', 'Without it the press would not be at its place.'),
    item('Fees of the engineer who installed the press', 'asset', 'prepaid', 'Installation makes the press ready for use.'),
    item('Stamp duty and registration fee for a plot of land', 'asset', 'expense', 'They are costs of buying the land.'),
    item('Cost of a new engine that replaces the old one in a ship and will last ten years', 'asset', 'expense', 'A part that is replaced and brings benefits for years is an asset. The old part is removed from the books.'),
    item('Oil and small repairs for the press', 'expense', 'asset', 'Such day-to-day servicing keeps the press as it was.'),
    item('Training of the workers who will run the press', 'expense', 'asset', 'AS 10 keeps the cost of training staff out of the cost of the asset.'),
    item('Painting of the factory walls, done every three years', 'expense', 'asset', 'It keeps the building in order and adds nothing to it.'),
    item('Opening party for a new plant', 'expense', 'asset', 'The costs of opening a new facility are not part of the asset.'),
    item('A service contract for three years, paid in advance when the press was bought', 'prepaid', 'asset', 'The service will be given in later years.'),
    item('Insurance of the plant, paid in March for the next twelve months', 'prepaid', 'expense', 'The cover belongs to the next year.'),
    item('GST on the press, for which the company can claim the full input tax credit', 'claim', 'asset', 'The company gets the tax back by setting it off.'),
    item('A deposit with the electricity board that comes back when the supply ends', 'claim', 'asset', 'The deposit is still owed to the company.'),
  ],
});

const PRICE = 'Price of the machine, without GST';
const COSTS = ['Freight and insurance on the way', 'Foundation and installation', 'Fees of the engineer for testing'] as const;
const NOT = ['Training of the staff', 'Service contract for the next three years', 'Opening ceremony', 'Repairs after three months of use'] as const;
const GST = 'GST, for which full input tax credit is available';
const machine = figureTemplate({
  id: 'U15.cost-of-a-machine',
  conceptId: 'c5',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const price = rng.int(12, 60) * 50_000;
    const gst = (price * 18) / 100;
    const [c1, c2] = rng.shuffle(COSTS).slice(0, 2) as [string, string];
    const [n1, n2] = rng.shuffle(NOT).slice(0, 2) as [string, string];
    const [a, b, x, y] = [rng.int(4, 18) * 5_000, rng.int(6, 24) * 5_000, rng.int(3, 14) * 5_000, rng.int(2, 12) * 5_000];
    if (new Set([a, b, x, y]).size < 4 || x === a + b || y === a + b) return null;
    const answer = price + a + b;
    const total = answer + gst + x + y;
    return {
      text: `${rng.pick(COMPANIES)} Ltd. bought a machine and charged all the amounts below, ${rupees(total)} in total, to the asset account. The auditor checks them against AS 10. At what cost should the machine stand in the books?`,
      tables: [money([[PRICE, price], ...rng.shuffle([[GST, gst], [c1, a], [c2, b], [n1, x], [n2, y]] as [string, number][])], ['Amount paid', '₹'])],
      hints: ['Keep what brings the machine to its place and into working condition.', 'A tax that comes back as a credit is no cost.'],
      working: [
        { title: 'Part of the cost', text: `${rupees(price)} + ${rupees(a)} + ${rupees(b)} = ${rupees(answer)}.` },
        { title: 'Not part of the cost', text: `GST ${rupees(gst)}, ${n1.toLowerCase()} ${rupees(x)}, ${n2.toLowerCase()} ${rupees(y)}.` },
      ],
      explanation: `The machine stands at ${rupees(answer)}. The asset account was too high by ${rupees(total - answer)}.`,
      answer,
      errors: [
        err(answer + gst, 'Kept the GST in the cost.', 'The company gets it back as a credit.', true),
        ...rng.shuffle([err(answer + x, `Kept “${n1.toLowerCase()}” in the cost.`, 'It does not bring the machine into working condition.'), err(price, 'Took the price alone.', `“${c1}” and “${c2.toLowerCase()}” belong to the cost.`), err(price + a, `Left out “${c2.toLowerCase()}”.`, 'It is needed to bring the machine into working condition.')]).slice(0, 2),
      ],
    };
  },
  check: (q: McqQuestion) => (q.prompt.tables?.[0]?.rows ?? []).reduce((s, r) => s + (r[0] === PRICE || COSTS.some((c) => c === r[0]) ? val(q, r[0] as string) : 0), 0),
});

const plantTest = classifyTemplate({
  id: 'U15.which-assertion-for-plant',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: ASSERTIONS,
  ask: 'Which assertion about property, plant and equipment does this test mainly serve?',
  hints: ['Where does the test start, and what would be wrong if it failed?'],
  items: [
    item('The auditor picks machines from the asset register and inspects them in the factory.', 'exists', 'complete', 'The test runs from the register to the machine.'),
    item('The auditor compares the report of the last physical check with the register and asks about each missing item.', 'exists', 'value', 'Assets that nobody can find may not exist.'),
    item('The auditor reads the title deed of the factory land.', 'rights', 'exists', 'The deed names the owner.'),
    item('The auditor asks a bank to confirm that it holds the title deeds of the client’s building as security for a loan.', 'rights', 'cutoff', 'The deeds and the charge on them show whose property it is, and on what terms.'),
    item('The auditor checks that vehicles are registered in the name of the company.', 'rights', 'exists', 'The registration shows the owner.'),
    item('The auditor goes through the repairs account to find new machines that were booked as an expense.', 'complete', 'exists', 'Such machines are missing among the assets.'),
    item('The auditor picks machines in the factory and looks for them in the asset register.', 'complete', 'exists', 'The test runs from the machine to the register.'),
    item('The auditor recalculates depreciation with the useful lives of Schedule II.', 'value', 'cutoff', 'Depreciation decides the carrying amount.'),
    item('The auditor looks for signs that a plant will no longer earn back its carrying amount.', 'value', 'exists', 'Such an asset has to be written down for impairment.'),
    item('The auditor checks that installation charges were added to the cost of a machine, and that training was not.', 'value', 'complete', 'The test is about the right amount.'),
    item('The auditor compares the installation certificate of a machine with the date from which it was depreciated.', 'cutoff', 'rights', 'The certificate shows in which period the asset became available.'),
    item('The auditor checks if a machine delivered on 2 April was entered in the register in March.', 'cutoff', 'complete', 'The purchase would stand in the wrong year.'),
  ],
});

// ---------------------------------------------------------------- c6

const COST = 'Cost of the machine';
const LIFE = 'Useful life';
const READY = 'Installed and available for use';
const USED = 'First used';
const MONTHS: Record<string, number> = { '1 July 2025': 9, '1 October 2025': 6, '1 January 2026': 3 };
const depreciation = figureTemplate({
  id: 'U15.depreciation-tested',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const life = rng.pick([8, 10, 15]);
    const cost = life * rng.int(2, 9) * 24_000;
    const ready = rng.pick(['1 July 2025', '1 October 2025'] as const);
    const used = ready === '1 July 2025' ? rng.pick(['1 October 2025', '1 January 2026'] as const) : '1 January 2026';
    const month = (cost * 95) / 100 / life / 12;
    const [m, u] = [MONTHS[ready]!, MONTHS[used]!];
    const answer = month * m;
    if (u === m - 1 || !Number.isInteger(month) || !Number.isInteger((cost / life / 12) * m)) return null;
    return {
      text: `${rng.pick(COMPANIES)} Ltd. bought a machine in its year ended 31 March 2026. The auditor works out the depreciation of the year to compare it with the books. What is the right charge?`,
      tables: [{ caption: 'The new machine', head: ['Point', 'Detail'], rows: [[COST, rupees(cost)], [LIFE, `${life} years`], ['Residual value', '5% of cost'], ['Method', 'Straight line'], [READY, ready], [USED, used]] }],
      conventions: ['Depreciation is worked out for full months.'],
      hints: ['AS 10 starts depreciation when the asset is available for use.', 'Take the residual value off the cost first.'],
      working: [
        { title: 'For a full year', text: `(${rupees(cost)} − 5%) ÷ ${life} = ${rupees(month * 12)}.` },
        { title: 'For this year', text: `From ${ready} to 31 March 2026 are ${m} months: ${rupees(month * 12)} × ${m}/12 = ${rupees(answer)}.` },
      ],
      explanation: `The charge for the year is ${rupees(answer)}.`,
      answer,
      errors: [
        err(month * u, 'Began with the first use.', `The machine was available on ${ready}, and depreciation runs from that day.`, true),
        ...rng.shuffle([err(month * 12, 'Charged a full year.', `The machine was available for ${m} months only.`), err((cost / life / 12) * m, 'Forgot the residual value.', 'The 5% that is left at the end is not depreciated.'), err(month * (m - 1), 'Counted one month too few.', `Count the month that begins on ${ready} as well: ${m} months.`)]).slice(0, 2),
      ],
    };
  },
  check(q: McqQuestion) {
    const day = q.prompt.tables?.[0]?.rows.find((r) => r[0] === READY)?.[1] as string;
    return ((val(q, COST) * 95) / 100 / val(q, LIFE) / 12) * (MONTHS[day] ?? 0);
  },
});

const WASCOST = 'Cost';
const WASDEP = 'Accumulated depreciation up to the day of sale';
const SOLD = 'Sale price';
const FEE = 'Costs of the sale';
const disposal = figureTemplate({
  id: 'U15.result-of-a-disposal',
  conceptId: 'c6',
  difficulty: 'complex',
  format: RUPEES,
  build(rng) {
    const cost = rng.int(40, 120) * K;
    const dep = Math.round((cost * rng.int(35, 75)) / 100 / K) * K;
    const book = cost - dep;
    const gain = rng.bool();
    const fee = rng.int(1, 5) * 5_000;
    const price = gain ? book + fee + rng.int(3, 12) * K : book - rng.int(3, 9) * K;
    const net = price - fee - book;
    if (price <= fee || net === 0) return null;
    const answer = Math.abs(net);
    const word = net > 0 ? 'profit' : 'loss';
    const [w1, w2] = [price - book, price - cost - fee];
    if (new Set([answer, Math.abs(w1), Math.abs(w2), price - fee, Math.abs(book - fee)]).size < 5 || w1 === 0) return null;
    return {
      text: `${rng.pick(COMPANIES)} Ltd. sold an old machine. The cashier credited the net amount received to “other income”, and the machine is still in the asset register. The auditor puts it right. What is the ${word} on the disposal?`,
      tables: [money([[WASCOST, cost], [WASDEP, dep], [SOLD, price], [FEE, fee]], ['The machine sold', '₹'])],
      hints: ['Compare the net amount received with the carrying amount, not with the cost.'],
      working: [
        { title: 'Carrying amount', text: `${rupees(cost)} − ${rupees(dep)} = ${rupees(book)}.` },
        { title: 'Net amount received', text: `${rupees(price)} − ${rupees(fee)} = ${rupees(price - fee)}.` },
        { title: 'Result', text: net > 0 ? `${rupees(price - fee)} − ${rupees(book)} = ${rupees(answer)}, a profit.` : `${rupees(book)} − ${rupees(price - fee)} = ${rupees(answer)}, a loss.` },
      ],
      explanation: `The ${word} is ${rupees(answer)}. The machine leaves the register, and only this amount goes to the statement of profit and loss.`,
      answer,
      errors: [
        err(price - fee, 'Took the net amount received for the result.', 'The carrying amount of the machine has to be taken off.', true),
        err(Math.abs(w1), 'Left out the costs of the sale.', 'They reduce the amount received.'),
        rng.bool() ? err(Math.abs(w2), 'Compared the amount received with the cost.', 'Depreciation has already reduced the machine to its carrying amount.') : err(book, 'Took the carrying amount for the result.', 'It has to be compared with the net amount received.'),
      ],
    };
  },
  check: (q: McqQuestion) => Math.abs(val(q, SOLD) - val(q, FEE) - (val(q, WASCOST) - val(q, WASDEP))),
});

const LATER: Scene[] = [
  scene('A company revalued only the two buildings whose prices had risen, and left the other three at cost. What does the auditor say under AS 10?', 'The whole class has to be revalued', 'If the revaluation model is chosen, it applies to the entire class. Picking only the winners would mislead readers.', ['Nothing, as each building is an asset of its own', 'Overlooked the rule for the class.', 'All buildings of the class have to follow the same model.'], ['No building may ever be carried above its cost', 'Forbade a model that AS 10 allows.', 'Revaluation is one of two models.'], ['The three others have to be written off', 'Went too far.', 'They have to be valued, not removed.']),
  scene('Land was revalued upwards for the first time. The company credited the increase to the statement of profit and loss as income. What is right under AS 10?', 'It goes to revaluation surplus under owners’ interests', 'The increase has not been earned by a sale. Only an increase that reverses an earlier loss on the same asset goes to profit.', ['It is income, as the company has become richer', 'Took a value for a profit that was earned.', 'Nothing has been sold.'], ['It is a liability to the registered valuer', 'Took an increase for a debt.', 'Only the fee is owed to the valuer.'], ['It is taken off the cost of the other land', 'Hid the increase.', 'The revalued land carries its new amount.']),
  scene('A company changed from the straight line to the reducing balance method, as the machine wears out faster in its first years. How does AS 10 treat the change?', 'As a change in an estimate, for the future', 'The remaining carrying amount is spread by the new method over the remaining life. Past years are not worked out again.', ['As an error, so that all past years are corrected', 'Took new knowledge for a mistake.', 'The old method was right at its time.'], ['As a breach of law, as a method may never change', 'Invented a ban.', 'The method is reviewed every year and follows the pattern of use.'], ['As a gain, which is credited to a reserve', 'Turned a charge into a gain.', 'The change affects the depreciation charge.']),
  scene('A company provided no depreciation on its building, “because its market price goes up every year”. What does the auditor reply?', 'Depreciation is due, as the building has a limited life', 'Depreciation spreads the cost over the useful life. A rising price does not stop the wear. Only land, as a rule, has no limited life.', ['The company is right, as the building loses no value', 'Took depreciation for a fall in price.', 'It is the spread of a cost.'], ['The company is right if it paints the building often', 'Took repairs for a reason to stop.', 'Repairs do not make its life endless.'], ['Depreciation is due on the land under it as well', 'Included the land.', 'Freehold land is not depreciated as a rule.']),
  scene('A machine that will not be used again stands in the yard. It is to be sold as scrap for about ₹ 40,000. Its carrying amount is ₹ 3 lakh. What does the auditor expect?', 'A write-down to what it can still bring', 'An asset held for disposal and out of use may not stand above its net realisable value. The loss belongs to this year.', ['The same carrying amount until the day of the sale', 'Put off a loss that is known.', 'The loss has already arisen.'], ['The usual depreciation for the rest of its life', 'Went on as if it were in use.', 'Its life in the business is over.'], ['An entry of ₹ 3 lakh as a debt of the scrap dealer', 'Recorded a sale that has not been made.', 'No dealer owes anything yet.']),
  scene('The auditor finds sales of scrapped machines in the cash book, but no entry of a disposal in the asset register. Which other error is likely?', 'Assets that no longer exist are still in the balance sheet', 'The cost and the depreciation of the machines have to be removed. Selling the machine and keeping it in the books overstates the assets.', ['Assets that the company owns are missing from the books', 'Looked in the wrong direction.', 'Here the books hold too much.'], ['Loans that the company has taken are missing', 'Moved to another area.', 'Nothing points to a loan.'], ['Customers who owe money are shown twice', 'Moved to another area.', 'The buyers of the scrap have paid.']),
  scene('Schedule II gives a useful life of 15 years for a kind of machine. The company uses 9 years. What does the auditor ask for?', 'Technical support for the shorter life, and a note on it', 'A company may use another life than Schedule II if it discloses this with a justification based on technical advice.', ['A correction to 15 years, as no other life is allowed', 'Took the life in the Schedule for a fixed rule.', 'The Schedule itself allows another life with a reason.'], ['Nothing, as a shorter life is always the safer one', 'Took caution for proof.', 'Too short a life misstates the profit too.'], ['A written consent of the maker of the machine', 'Asked the wrong person.', 'Technical advice is needed, and no consent.']),
  scene('A new roof replaced the old one of a factory at a cost of ₹ 18 lakh and will last 20 years. The company added it to the building and changed nothing else. What is still missing?', 'The carrying amount of the old roof has to be taken out', 'AS 10 lets the new part enter the books and the replaced part leave them. Otherwise two roofs stand in the accounts.', ['The new roof has to be charged as a repair of the year', 'Took a new part for day-to-day servicing.', 'It serves for 20 years.'], ['The new roof has to be shown as a prepaid expense', 'Chose the wrong heading.', 'It is a part of the building.'], ['The old roof has to be revalued at its market price', 'Gave a value to what is gone.', 'It no longer exists.']),
  scene('Three years ago land was revalued upwards by ₹ 20 lakh, and the surplus is still there. Now its value has fallen by ₹ 28 lakh. How does AS 10 treat the fall?', '₹ 20 lakh against the surplus, ₹ 8 lakh as an expense', 'The fall first uses up the surplus of the same asset. The rest goes to the statement of profit and loss.', ['₹ 28 lakh as an expense of the year', 'Overlooked the surplus.', 'It was built up by this very land.'], ['₹ 28 lakh against the surplus of all assets', 'Used the surplus of other assets.', 'Each asset has its own.'], ['Nothing, as land is not depreciated', 'Mixed two rules.', 'Revalued land is carried at its new value.']),
  scene('A law of January forbids the only product of a special plant. The plant stands in the books at ₹ 6 crore. What does the auditor ask for under AS 28?', 'A test of the amount that can still be recovered', 'The ban is a sign of impairment. If use or sale brings in less than ₹ 6 crore, the plant is written down.', ['A longer useful life, so that the yearly charge falls', 'Hid the loss in later years.', 'The plant has lost its use.'], ['A revaluation upwards, as the plant is now rare', 'Took rare for valuable.', 'Nobody needs a plant whose product is forbidden.'], ['No change until the plant has been sold', 'Waited for the sale.', 'A loss in value is recorded when it arises.']),
  scene('The body of a furnace lasts 20 years. Its lining costs a third of the whole and lasts 4 years. The client depreciates everything over 20 years. What does the auditor say?', 'The lining is depreciated by itself over 4 years', 'AS 10 asks for a separate charge for a part whose cost is significant and whose life differs.', ['The whole furnace is depreciated over 4 years', 'Used the shortest life for all.', 'The body serves for 20 years.'], ['The whole furnace is depreciated over 12 years', 'Took the middle of the two.', 'Then both parts would be wrong.'], ['The lining is not depreciated, as it is replaced', 'Mixed up two things.', 'What wears out has to be charged while it is used.']),
  scene('For three months a machine stood still because orders were lacking. The client uses the straight line method and stopped the depreciation for this time. What does the auditor say?', 'The charge goes on while the machine is idle', 'Under the straight line method the cost is spread over time. It ends when the asset is fully depreciated, disposed of, or held for disposal and out of use.', ['The charge stops, as nothing was produced', 'Used the logic of another method.', 'Only a charge by output would fall to nil.'], ['The charge doubles after the idle time', 'Invented a rule.', 'Nothing has to be caught up if it never stopped.'], ['The charge is replaced by a provision for repairs', 'Exchanged two costs.', 'Idle machines are not repairs.']),
];
const later = sceneTemplate({ id: 'U15.changes-after-purchase', conceptId: 'c6', difficulty: 'medium', scenes: LATER, hints: ['Carrying amount, useful life, and what still exists: which of the three is touched?'] });

// ---------------------------------------------------------------- c7

const PLANT: Fact[] = [
  fact('The management checks the assets physically at reasonable intervals, and the auditor reviews how it is done.', 'The auditor has to inspect each asset of the company every year.', 'A large company may check its assets in turn over some years, if the plan covers all of them.'),
  fact('Title to land is proved by the title deed.', 'Title to land is proved by a photograph of the land.', 'A photograph can show that the land exists, but not who owns it.'),
  fact('If a bank holds the title deed as security, the auditor asks the bank for a confirmation.', 'If a bank holds the title deed as security, the auditor treats the bank as owner of the land.', 'A charge does not pass the ownership to the lender.'),
  fact('Differences between the physical check and the register are investigated and dealt with in the books.', 'Differences between the physical check and the register are left open until the assets are sold.', 'Assets that cannot be found have to be written off.'),
  fact('Benami property is held in the name of one person, while another has paid for it and benefits from it.', 'Benami property is property that is owned by two companies in equal shares.', 'The law forbids it, and such property can be confiscated.'),
  fact('Under CARO 2020 the auditor states whether proceedings for benami property are pending against the company.', 'Under CARO 2020 the auditor decides whether a property is benami and takes it away.', 'The statement is about proceedings and their disclosure. The decision lies with the authorities.'),
  fact('An asset taken on hire is not shown as owned property of the client.', 'An asset taken on hire is shown as owned property, since it stands in the factory.', 'The asset exists there, but it belongs to someone else.'),
  fact('Purchases of large assets are traced to the approval of the board or of an authorised officer.', 'Purchases of large assets are traced to the approval of the supplier.', 'Approval shows that the purchase was meant for the business and was within the powers given.'),
  fact('Freehold land is not depreciated as a rule, since its life has no limit.', 'Freehold land is depreciated like the building that stands on it.', 'AS 10 treats land and building as separate assets.'),
];
const plantTrue = factTemplate({ id: 'U15.true-of-plant', conceptId: 'c7', difficulty: 'easy', about: 'the audit of property, plant and equipment', facts: PLANT, hints: ['Exists, is owned, is complete, is well valued: which one is meant?'] });
const plantStatements = statementsTemplate({ id: 'U15.statements-on-plant', conceptId: 'c7', difficulty: 'complex', about: 'property, plant and equipment in an audit', facts: PLANT, hints: ['Keep existence and ownership apart.'] });

const OWN: Scene[] = [
  scene('A factory building stands on land whose deed is in the name of the managing director. The company paid the price. The director says, “It is safe with me.” What does the auditor look at?', 'Rights over the land, the note on it, and the statement under CARO', 'The deed does not support the claim of the company. The agreement with the director, the payment and the disclosure have to be examined.', ['Only the building, as land is never part of an audit', 'Left out a large asset.', 'Land is an asset like others and has to be tested.'], ['Only the price, as the rest is a private affair', 'Took it for a private matter.', 'The members have lost the proof of their property.'], ['Nothing, as the word of a director is enough', 'Relied on a claim.', 'Evidence from documents is stronger than words.']),
  scene('A company has 9,000 assets in 60 places. It checks one-third of the places each year. What does the auditor think of this?', 'It can be reasonable, if all places are covered in three years', 'CARO speaks of reasonable intervals. Size and kind of the assets matter, and valuable or movable items may need shorter ones.', ['It is wrong, as the law asks for a yearly check of all', 'Read more into the rule.', 'The Order names no fixed period.'], ['It is wrong, as the auditor has to do the check', 'Moved the duty.', 'The management makes the check.'], ['It is right, if only the cheapest assets are checked', 'Turned the risk upside down.', 'The valuable ones matter most.']),
  scene('The original deeds of a building are with a bank as security. The auditor saw only a photocopy in the company’s file. What is the best next step?', 'To ask the bank for a written confirmation', 'The bank is independent and holds the original. Its letter also shows the charge and the loan.', ['To accept the copy, as the original is safe', 'Stopped too early.', 'A copy can be altered or out of date.'], ['To treat the building as property of the bank', 'Took a charge for ownership.', 'The bank has only security.'], ['To ask the company to draw up a new deed', 'Asked for something it cannot do.', 'A deed comes from the sale and its registration.']),
  scene('At a physical check, four computers of the register could not be found. Three others were found that are not in the register. What should happen?', 'Both groups are investigated and corrected in the books', 'Missing items touch existence, items not recorded touch completeness. They must not be set off against each other.', ['Nothing, as the difference is only one computer', 'Set one error off against the other.', 'Both show that the register is not reliable.'], ['The three new ones are used in place of the missing', 'Covered up a loss.', 'The four may have been stolen.'], ['Only the four missing ones are looked into', 'Forgot half of the finding.', 'The three may have been bought and booked as an expense.']),
  scene('A flat was bought with money of the company in the name of an employee who knows nothing of it. The flat is let, and the rent goes to the company. Proceedings have begun. What is this?', 'Benami property, which is reported under clause (i) of CARO', 'One person’s name stands for another who paid and benefits. The Order asks whether proceedings are pending and are properly disclosed.', ['A gift to the employee, which needs no mention', 'Overlooked who benefits.', 'The rent goes to the company.'], ['A lease, as the employee lets the flat', 'Took the name for the owner.', 'The employee does not even know of the flat.'], ['A normal purchase, as the company has paid', 'Overlooked the false name.', 'Paying is not the point. The name on the deed is.']),
  scene('In May the auditor inspects a new machine that is in the register at 31 March. How can the auditor make sure that it was there on that day?', 'With the delivery and installation papers of March', 'The inspection shows that the machine is there in May. Papers from before the year end connect it to the balance sheet date.', ['With nothing more, as a machine does not move', 'Took May for March.', 'It could have come in April.'], ['With the depreciation charge of the new year', 'Used a calculation of the client.', 'It proves no date.'], ['With the opinion of a worker at the machine', 'Relied on memory.', 'Dated papers are stronger.']),
  scene('A machine on hire stands in the factory of the client, painted in the client’s colours. The client has put it among its own assets. How is this error best found?', 'By asking for the purchase invoice and the proof of ownership', 'Inspection proves only that the machine exists. The invoice or the hire agreement shows whose it is.', ['By inspecting the machine once more in good light', 'Repeated the wrong test.', 'The eye sees existence, not ownership.'], ['By recalculating the depreciation of the machine', 'Tested the amount.', 'The owner is in question.'], ['By counting all of the machines in the factory', 'Tested existence again.', 'The machine is there, but is not owned.']),
  scene('A company sold a plot in January and received the price. The deed was signed and registered in January too. The plot is still in the balance sheet of 31 March. Which assertion is wrong first of all?', 'Rights: the plot belongs to someone else', 'The land is still there, but the company has given up its rights. It has to leave the books with the profit or loss on the sale.', ['Existence: the plot has disappeared', 'Took a sale for a disappearance.', 'Land does not vanish. It changes the owner.'], ['Completeness: the plot is missing', 'Turned the error round.', 'It is in the books, though it should not be.'], ['Valuation: the plot has the wrong price', 'Looked for a better amount.', 'No amount is right for a plot that is not owned.']),
  scene('A search at the Registrar shows a charge of a bank on the factory building. The notes to the accounts say nothing about it. What does the auditor ask for?', 'A note that the building is security for the loan', 'The building still belongs to the company, but its use is restricted. Readers have to know this.', ['A transfer of the building to the bank in the books', 'Took a charge for a sale.', 'The bank has only a right in case of default.'], ['A lower value of the building by the amount of the loan', 'Set a loan off against an asset.', 'Both are shown in full.'], ['Nothing, as the search is open to all readers', 'Left the work to the readers.', 'The notes have to tell it.']),
  scene('A new hall has been in use since October. On 31 March it still stands under capital work-in-progress. What follows?', 'It is moved to buildings, with depreciation since October', 'Work-in-progress is for assets that are not yet ready. Leaving the hall there hides half a year of depreciation.', ['It stays there until the last invoice has been paid', 'Went by the payment.', 'What counts is that it is ready for use.'], ['It is moved to buildings, with depreciation from April on', 'Lost half a year.', 'The hall has been used since October.'], ['It stays there, with a note on when it was first used', 'Let a note replace an entry.', 'The heading and the profit stay wrong.']),
  scene('A trade mark stands in the balance sheet at ₹ 12 lakh. The renewal fees have not been paid for years. How does the auditor test the main doubt?', 'With the public register of trade marks', 'If the registration has lapsed, the right may be gone. The register shows the owner and the date to which it is valid.', ['With the invoice of the year in which it was bought', 'Took the past for the present.', 'It proves the cost and not that the right still exists.'], ['With an inspection of the goods that bear the mark', 'Looked at the goods.', 'Anyone can print a mark.'], ['With a new calculation of the yearly amortisation', 'Tested the amount.', 'The right itself is in doubt.']),
  scene('In the registration papers of three trucks, the company is named as owner and a finance company as lender. What does the auditor conclude?', 'The trucks belong to the company, and secure a loan', 'The entry of a lender is a charge. The loan has to be in the books, and the security in the notes.', ['The trucks belong to the lender until the loan is repaid', 'Took security for ownership.', 'The papers name the company as owner.'], ['The trucks belong to both of them, with half the value each', 'Shared the asset.', 'A lender does not own a part.'], ['The trucks are on hire and have to leave the books', 'Took a loan for a hire.', 'For hired trucks another owner would be named.']),
];
const own = sceneTemplate({ id: 'U15.title-and-physical-check', conceptId: 'c7', difficulty: 'medium', scenes: OWN, hints: ['Is it there? Is it owned? These are two questions.'] });

export const plantTemplates = asTwoMarks(capital, machine, plantTest, depreciation, disposal, later, plantTrue, plantStatements, own);
