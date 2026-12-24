/** A59 word templates: who sets standards, who applies them, Ind AS, the three assumptions, choosing, disclosing and changing policies. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, pickTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Item, type Scene } from '../C/costing.shared';
import { twoMarks } from './A60.shared';

// ---------------------------------------------------------------- c1: GAAP, and who sets standards

type Body = 'govt' | 'icai' | 'nfra' | 'iasb';
const BODIES = {
  govt: { label: 'The Central Government', means: 'It prescribes the standards for companies by rules, through the Ministry of Corporate Affairs.' },
  icai: { label: 'The Institute of Chartered Accountants of India (ICAI)', means: 'Its Accounting Standards Board frames the standards, and it issues those for entities that are not companies.' },
  nfra: { label: 'The National Financial Reporting Authority (NFRA)', means: 'It examines what is recommended for companies, and advises the Government.' },
  iasb: { label: 'The International Accounting Standards Board (IASB)', means: 'It issues the international standards, IFRS.' },
} as const;
const BODY_ITEMS: Item<Body>[] = [
  item('Which body **prescribes**, by rules under the Companies Act, 2013, the standards that companies must follow?', 'govt', 'icai', 'Section 133 gives this power to the Central Government.'),
  item('Which body **notified** the Indian Accounting Standards (Ind AS) for companies in February 2015?', 'govt', 'iasb', 'They were notified as rules by the Ministry of Corporate Affairs.'),
  item('Which body made the change of March 2026 to AS 22 **binding** on companies?', 'govt', 'icai', 'A standard for companies is changed by a notification of the Government.'),
  item('Which body **issues** the Accounting Standards for a partnership firm or a sole trader?', 'icai', 'govt', 'The rules of the Government are for companies. Others follow the standards issued by this body.'),
  item('Which body **recommends** the standards for companies in the first place?', 'icai', 'nfra', 'Its Accounting Standards Board prepares them, and the recommendation then goes on.'),
  item('Which body divided entities that are not companies into **MSMEs and Large entities** from 1 April 2024?', 'icai', 'govt', 'It did so in an announcement on its own standards.'),
  item('Which body **examines the recommendations** on standards for companies before the Government prescribes them?', 'nfra', 'icai', 'Section 133 asks the Government to consult it.'),
  item('Which body, set up under section 132 of the Companies Act, 2013, **monitors compliance** with accounting and auditing standards?', 'nfra', 'govt', 'This authority was set up in 2018 for large and listed companies in particular.'),
  item('Which body **issues IFRS**?', 'iasb', 'icai', 'International Financial Reporting Standards come from this board.'),
  item('Which body wrote the standard on leases, IFRS 16, that Ind AS 116 follows?', 'iasb', 'govt', 'Ind AS are converged with the standards of this board.'),
];

const GAAP: Fact[] = [
  fact('GAAP is the whole body of accepted accounting rules, standards and practices.', 'GAAP is a single law passed by Parliament.', 'Some of it is law, some comes from standards, and some from long practice.'),
  fact('Accounting standards deal with recognition, measurement, presentation and disclosure.', 'Accounting standards deal only with the layout of the balance sheet.', 'They say when, at what amount and how an item is shown.'),
  fact('If a law and an accounting standard differ, the law prevails.', 'If a law and an accounting standard differ, the standard prevails.', 'The general instructions to the notified standards say so.'),
  fact('Accounting standards are meant for material items.', 'Accounting standards apply with full force to items of no importance.', 'An item is material if knowing it might influence a reader.'),
  fact('Standards narrow the choice of accounting methods, but do not end it.', 'Standards leave only one method for every transaction.', 'For inventories, for example, both FIFO and weighted average are allowed.'),
  fact('Uniform standards make the accounts of different companies easier to compare.', 'Uniform standards make every company show the same profit.', 'The same rules are applied to different facts.'),
  fact('In the United States, standards are set by the FASB.', 'IFRS are set by the FASB.', 'The FASB sets standards for US GAAP. IFRS come from the IASB.'),
];

// ---------------------------------------------------------------- c2: SMCs and MSMEs

const SMC: Fact[] = [
  fact('Turnover of an SMC is up to ₹ 250 crore, leaving out other income.', 'Turnover of an SMC is up to ₹ 250 crore, with other income included.', 'The definition takes turnover alone, for the year before.'),
  fact('Borrowings of an SMC are up to ₹ 50 crore at any time in the year before.', 'Borrowings of an SMC are up to ₹ 50 crore on the last day of the year before.', 'A higher amount on any day of that year is enough to fail the test.'),
  fact('A listed company is not an SMC, however small it is.', 'A listed company is an SMC if its turnover is small.', 'Investors at large rely on its accounts.'),
  fact('A bank or an insurance company is not an SMC.', 'A bank or an insurance company is an SMC if its borrowings are small.', 'The definition leaves out banks, financial institutions and insurers.'),
  fact('A subsidiary of a company that is not an SMC is not one either.', 'A subsidiary is judged by its own size alone.', 'Otherwise a large group could claim relief through small companies.'),
  fact('An SMC that uses a relief says in a note that it is an SMC.', 'An SMC that uses a relief need not tell its readers.', 'Readers have to know why some disclosures are missing.'),
  fact('A company that newly falls within the limits waits two consecutive years for the relief.', 'A company that newly falls within the limits gets the relief at once.', 'This stops a company from moving in and out of the relief.'),
];

// ---------------------------------------------------------------- c3: convergence

const TERMS: [string, string][] = [
  ['GAAP', 'The whole body of accepted accounting rules and practices'],
  ['Accounting Standard (AS)', 'Indian standard for companies outside the Ind AS road map, and for others'],
  ['Ind AS', 'Indian standard that is converged with IFRS'],
  ['IFRS', 'International standards issued by the IASB'],
  ['Convergence', 'Bringing national standards close to IFRS, with some differences kept'],
  ['Adoption', 'Using IFRS as issued by the IASB, without any change'],
  ['Carve-out', 'A point on which Ind AS departs from IFRS'],
  ['NFRA', 'Authority that advises on standards for companies and watches compliance'],
  ['SMC', 'Company small enough for some relief from the standards'],
];

const CONVERGE: Fact[] = [
  fact('Convergence brings national standards close to IFRS, and keeps some differences.', 'Convergence means taking over IFRS word for word.', 'Taking them over without change is called adoption.'),
  fact('India has converged with IFRS through Ind AS.', 'India has adopted IFRS as issued by the IASB.', 'Ind AS are close to IFRS, but have some differences to suit Indian law and conditions.'),
  fact('Ind AS are notified under the Companies Act, 2013.', 'Ind AS are published by the IASB.', 'They are Indian standards, prescribed by rules.'),
  fact('A carve-out is a point on which Ind AS departs from IFRS.', 'A carve-out is a relief for small companies.', 'Something in IFRS is cut out or changed for India.'),
  fact('AS and Ind AS are both in force, for different companies.', 'Ind AS have replaced AS for all companies.', 'A company follows one set or the other.'),
  fact('One set of high standards across countries can lower the cost of raising capital.', 'One set of standards across countries makes it harder to raise capital abroad.', 'Investors abroad understand the accounts without having them redrawn.'),
  fact('Ind AS 115 corresponds to IFRS 15.', 'Ind AS 115 corresponds to IAS 15.', 'Ind AS numbered above 100 follow IFRS, and lower numbers follow the older IAS.'),
];

// ---------------------------------------------------------------- c4: the road map

const ROAD: Fact[] = [
  fact('Unlisted companies with a net worth of ₹ 250 crore or more apply Ind AS.', 'Unlisted companies apply Ind AS only with a net worth of ₹ 1,000 crore or more.', 'This limit has been in force since 1 April 2017. It leaves aside banks and insurers.'),
  fact('A company listed on the main exchange applies Ind AS, whatever its net worth.', 'A company listed on the main exchange applies Ind AS only above a net worth of ₹ 250 crore.', 'This has been the rule since 1 April 2017.'),
  fact('A company in the process of listing its debentures on the main board applies Ind AS.', 'A listing brings Ind AS only when equity shares are already traded.', 'Equity and debt securities both count, in India or abroad, and so does a listing that is under way.'),
  fact('Insurers apply Ind AS from 1 April 2026, or a year later if their regulator has agreed.', 'Insurers do not yet have a date from which to apply Ind AS.', 'IRDAI, the regulator of insurers, brought this in by its own regulations.'),
  fact('A listing on an SME exchange does not by itself bring Ind AS.', 'A listing on an SME exchange brings Ind AS at once.', 'The rules leave such companies out of the listing test.'),
  fact('A company that has once applied Ind AS goes on applying them.', 'A company goes back to AS when its net worth falls below the limit.', 'The rules allow no return, even if the conditions are no longer met.'),
  fact('A subsidiary of a company that must apply Ind AS applies them too.', 'A subsidiary applies Ind AS only if its own net worth is large enough.', 'Holding companies, joint ventures and associates are drawn in as well.'),
  fact('An NBFC with a net worth below ₹ 250 crore may not choose Ind AS of its own accord.', 'An NBFC with a net worth below ₹ 250 crore may choose Ind AS of its own accord.', 'Voluntary use is closed to such companies, unlike others.'),
  fact('Ind AS apply to the separate and to the consolidated accounts of a company.', 'Ind AS apply to the consolidated accounts only.', 'A company that is covered uses one set of standards for both.'),
];

const APPLY: Scene[] = [
  {
    stem: 'The net worth of an unlisted manufacturing company was ₹ 210 crore on 31 March 2025. It rose to ₹ 265 crore on 31 March 2026. It belongs to no group. From which year must it apply Ind AS?',
    correct: '2026-27, with figures of 2025-26 for comparison',
    wrong: [
      err('2025-26, the year in which it crossed the limit', 'Applied the rule to the year of crossing.', 'The test is made at the end of a year, and Ind AS follow from the next.', true),
      err('2026-27, without figures for comparison', 'Left out the comparatives.', 'The figures of the year before are given under Ind AS too.'),
      err('Never, as only listed companies are covered', 'Overlooked unlisted companies.', 'Those with a net worth of ₹ 250 crore or more are covered.'),
    ],
    why: 'A company that first meets the limit at the end of a year applies Ind AS from the next year, with comparatives.',
  },
  {
    stem: 'The equity shares of a trading company are listed on the main board of a stock exchange. Its net worth is ₹ 35 crore. Which standards does it follow for 2026-27?',
    correct: 'Ind AS, as its shares are listed on the main board',
    wrong: [
      err('AS, as its net worth is below ₹ 250 crore', 'Used the limit for unlisted companies.', 'Since 1 April 2017 all companies on the main board are covered.', true),
      err('AS, as a small and medium-sized company', 'Took a small company for an SMC.', 'A listed company cannot be an SMC.'),
      err('IFRS as issued, since outside investors hold its shares', 'Mixed up convergence and adoption.', 'Companies in India follow the notified Ind AS.'),
    ],
    why: 'From 1 April 2017 every company listed on the main board came under Ind AS, whatever its net worth.',
  },
  {
    stem: 'A company is listed only on an SME exchange. Its net worth is ₹ 80 crore, it belongs to no group, and it has never applied Ind AS. What is right for 2026-27?',
    correct: 'It may stay with AS, though it is free to choose Ind AS',
    wrong: [
      err('It must apply Ind AS, as every listed company does', 'Overlooked the exception for SME exchanges.', 'Such a listing does not bring Ind AS by itself.', true),
      err('It must stay with AS, and may not choose Ind AS', 'Closed the voluntary route.', 'Companies other than banks, insurers and small NBFCs may choose Ind AS.'),
      err('It need not follow any notified standard', 'Took an exception from Ind AS for freedom from all standards.', 'A company follows either AS or Ind AS.'),
    ],
    why: 'The rules leave a listing on an SME exchange out of the test. The company may still choose Ind AS.',
  },
  {
    stem: 'An unlisted company has applied Ind AS since 2017-18. After heavy losses its net worth is ₹ 140 crore on 31 March 2026. What does it follow for 2026-27?',
    correct: 'Ind AS, as there is no way back once they are applied',
    wrong: [
      err('AS, as it is now below the limit of ₹ 250 crore', 'Tested the limit again.', 'Ind AS go on for all later years, even if the conditions fail.', true),
      err('AS, after two consecutive years below the limit', 'Used a rule for small companies.', 'The wait of two years belongs to the relief for SMCs.'),
      err('Either set, as the company may choose each year', 'Allowed a free choice.', 'Consistency and the rules do not allow it.'),
    ],
    why: 'Once a company applies Ind AS, by duty or by choice, it does so for all later financial statements.',
  },
  {
    stem: 'An unlisted company with a net worth of ₹ 12 crore is a subsidiary of a company listed on the main board. Neither is a bank, an insurer or an NBFC. What does the subsidiary follow?',
    correct: 'Ind AS, as its holding company has to apply them',
    wrong: [
      err('AS, as its own net worth is far below ₹ 250 crore', 'Judged the subsidiary alone.', 'Subsidiaries of covered companies are covered too.', true),
      err('AS for its own accounts, and Ind AS for the group only', 'Split the accounts.', 'It applies Ind AS in its own accounts as well.'),
      err('AS, unless it is itself listed on an exchange', 'Looked for its own listing.', 'The link with the holding company is enough.'),
    ],
    why: 'Holding companies, subsidiaries, joint ventures and associates of a covered company apply Ind AS as well.',
  },
  {
    stem: 'An unlisted NBFC has a net worth of ₹ 180 crore, and belongs to no group. Its directors would like to apply Ind AS of their own accord. May they?',
    correct: 'No, as an NBFC below the limit may not choose them',
    wrong: [
      err('Yes, as any company may choose Ind AS', 'Used the rule for other companies.', 'NBFCs with a net worth below ₹ 250 crore are shut out of the choice.', true),
      err('Yes, and in fact they must, since 1 April 2019', 'Misread the second phase for NBFCs.', 'It covers listed NBFCs, and unlisted ones from ₹ 250 crore upwards.'),
      err('No, as Ind AS never apply to an NBFC', 'Went too far.', 'NBFCs came in from 1 April 2018 and 1 April 2019, by size and listing.'),
    ],
    why: 'NBFCs apply Ind AS by the road map alone, and those below ₹ 250 crore may not do so voluntarily.',
  },
  {
    stem: 'An unlisted service company with a net worth of ₹ 60 crore chose Ind AS for 2025-26, to please a foreign lender. The loan has been repaid. Can it go back to AS for 2026-27?',
    correct: 'No, as a voluntary choice binds later years as well',
    wrong: [
      err('Yes, as it was never bound to apply Ind AS', 'Took the choice to be open each year.', 'Once made, the choice holds for all later years.', true),
      err('Yes, if the auditor and the lender agree', 'Looked for consent.', 'The rules give no such way out.'),
      err('Yes, but the accounts of 2025-26 must be drawn up again', 'Allowed a return with a restatement.', 'There is no return at all.'),
    ],
    why: 'The rules treat duty and choice alike: Ind AS once applied are applied from then on.',
  },
  {
    stem: 'An unlisted NBFC has had a net worth of ₹ 320 crore for many years. Since when has it had to apply Ind AS?',
    correct: 'Since the year that began on 1 April 2019',
    wrong: [
      err('Since the year that began on 1 April 2017', 'Used the road map of other companies.', 'NBFCs have dates of their own.', true),
      err('Since the year that began on 1 April 2018', 'Used the first phase for NBFCs.', 'It covered those with a net worth of ₹ 500 crore or more.'),
      err('Not yet, as the start has been put off for NBFCs', 'Mixed up NBFCs and banks.', 'It is for scheduled commercial banks that the start was put off, in March 2019.'),
    ],
    why: 'The second phase for NBFCs, from 1 April 2019, covers listed ones and unlisted ones from ₹ 250 crore up to ₹ 500 crore.',
  },
  {
    stem: 'A scheduled commercial bank has a net worth of ₹ 900 crore. Which statement about Ind AS was right for it under the Reserve Bank’s circular of 22 March 2019?',
    correct: 'Their use by such banks is put off until further notice',
    wrong: [
      err('It applies them, as its net worth is above ₹ 500 crore', 'Used the limit for other companies.', 'Banks have a road map of their own.', true),
      err('It applies them to its consolidated accounts only', 'Split the accounts.', 'The start was put off for the whole of the accounts.'),
      err('It may choose them freely, like any other company', 'Overlooked the special rule.', 'A bank moves only when its regulator asks it to.'),
    ],
    why: 'The start for scheduled commercial banks, first planned for 1 April 2018, was put off by the Reserve Bank until further notice.',
  },
];

// ---------------------------------------------------------------- c5: the three assumptions

type Ass = 'going' | 'same' | 'accrual' | 'choice';
const ASSUMPTIONS = {
  going: { label: 'Going concern', means: 'The business is taken to continue, with neither intention nor need to close or to shrink greatly.' },
  same: { label: 'Consistency', means: 'Accounting policies are taken to be the same from one period to the next.' },
  accrual: { label: 'Accrual', means: 'Income and costs belong to the period in which they are earned or incurred.' },
  choice: { label: 'None of the three: a consideration in choosing policies', means: 'Prudence, substance over form and materiality guide the choice of policies.' },
} as const;
const ASS_ITEMS: Item<Ass>[] = [
  item('A factory is shown at cost less depreciation, and not at what a forced sale would bring.', 'going', 'choice', 'No forced sale is expected, as the business will go on.', 'A factory shown at cost less depreciation, not at forced-sale value'),
  item('A loan due after eight years is shown as a long-term debt.', 'going', 'accrual', 'The business is taken to be there in eight years to repay it.', 'A loan due after eight years shown as long-term'),
  item('A company that will be closed down in June has to say so, and to value its assets on another basis.', 'going', 'same', 'This assumption does not hold for it, so that has to be disclosed.', 'A company about to close values its assets on another basis'),
  item('Depreciation has been charged by the same method for years.', 'same', 'accrual', 'The same policy is followed from one period to the next.', 'Depreciation by the same method for years'),
  item('The cost of goods in hand is found by the same formula as last year.', 'same', 'choice', 'The policy has not been changed.', 'Goods in hand valued by the same formula as last year'),
  item('A reader can compare the profits of two years, since the methods behind them are alike.', 'same', 'going', 'Comparison over time rests on unchanged policies.', 'Profits of two years found by like methods'),
  item('Wages for March, paid in April, are a cost of March.', 'accrual', 'going', 'The cost belongs to the month in which the work was done.', 'Wages for March, paid in April, a cost of March'),
  item('Interest earned up to 31 March is income, though it will be received in June.', 'accrual', 'choice', 'It is recorded when it is earned, and not when money comes in.', 'Interest earned by 31 March, received in June, as income'),
  item('Insurance paid in advance for next year is not a cost of this year.', 'accrual', 'same', 'The cost belongs to the period that it covers.', 'Insurance for next year kept out of this year’s cost'),
  item('A likely loss is provided for, and a hoped-for profit is left out.', 'choice', 'accrual', 'This is prudence.', 'A likely loss provided for, a hoped-for profit left out'),
  item('A machine bought on hire purchase is shown as an asset, though the seller still holds the legal title.', 'choice', 'going', 'This is substance over form.', 'A hire-purchase machine shown as an asset of the user'),
  item('A stapler worth ₹ 300 is charged to expense at once, though it will last for years.', 'choice', 'accrual', 'This is materiality.', 'A stapler charged to expense at once'),
];

// ---------------------------------------------------------------- c6: choosing policies

const CHOOSE: Scene[] = [
  {
    stem: 'A customer has sued a company. Its lawyers think that it will lose, and put the likely damages at about ₹ 5,00,000. The judgment will come next year. The manager wants to wait. Which consideration speaks against waiting, and what does it ask for?',
    correct: 'Prudence: provide the best estimate of the loss now',
    wrong: [
      err('Materiality: leave it out, as the exact amount is not known', 'Used uncertainty of amount as a reason for silence.', 'A best estimate is enough for a known and likely loss.', true),
      err('Accrual: record the loss in the year of the judgment', 'Tied the loss to the judgment.', 'The event that led to the loss has already happened.'),
      err('Substance over form: treat the damages as a loan', 'Chose an idea that does not fit.', 'No one is arguing about the legal form of a transaction.'),
    ],
    why: 'Provision is made for known liabilities and losses, even if the amount is only a best estimate.',
  },
  {
    stem: 'A company expects to sign an order in May that would bring a profit of ₹ 8,00,000. The director wants the profit in the accounts of the year to 31 March. Which consideration forbids it?',
    correct: 'Prudence, as profits are not anticipated',
    wrong: [
      err('Materiality, as the amount is too large to be shown', 'Turned materiality around.', 'A large amount would be shown, if it were earned.', true),
      err('Going concern, as the order may never come', 'Took doubt about an order for doubt about the business.', 'The business goes on with or without this order.'),
      err('Consistency, as last year had no such order', 'Took a new event for a new policy.', 'A new kind of income does not break consistency.'),
    ],
    why: 'Profits are recognised only when they are realised, though not necessarily in cash.',
  },
  {
    stem: 'A company has sold a plot, been paid in full and handed it over. Only the registration of the deed is pending. How should the plot be treated, and why?',
    correct: 'As sold, since substance counts more than legal form',
    wrong: [
      err('As its own, since the legal title has not yet passed', 'Looked at the legal form only.', 'All risks and benefits are already with the buyer.', true),
      err('As its own, since prudence delays every sale', 'Stretched prudence.', 'The profit has been realised, and the money is in hand.'),
      err('As sold in part, until the deed is registered', 'Looked for a middle way.', 'Nothing of substance is left with the seller.'),
    ],
    why: 'Transactions are treated by their substance, and not merely by their legal form.',
  },
  {
    stem: 'On 28 March a company “sells” goods to a finance firm for ₹ 20,00,000, and agrees to buy them back on 28 June for ₹ 20,60,000. The goods never leave its store. How is this treated?',
    correct: 'As a loan of ₹ 20,00,000, going by its substance',
    wrong: [
      err('As a sale, as there is an agreement and a payment', 'Looked at the form of the papers.', 'The company has to take the goods back, so it has sold nothing in substance.', true),
      err('As a sale with a provision for a loss of ₹ 60,000', 'Accepted the sale and added prudence.', 'The ₹ 60,000 is interest on a loan.'),
      err('As nothing at all until 28 June, since the goods have not moved', 'Left out a real event.', 'Money has come in and has to be repaid.'),
    ],
    why: 'The price rises with time, and the goods come back. In substance money has been borrowed against goods.',
  },
  {
    stem: 'An office buys twenty waste-paper baskets for ₹ 2,400 in all. They will last for ten years. The company, with a turnover of ₹ 90 crore, charges them to expense. Which consideration supports this?',
    correct: 'Materiality, as no reader’s decision depends on it',
    wrong: [
      err('Prudence, as the baskets may be lost any day', 'Chose prudence for a trifle.', 'The reason is the size of the item for a reader.', true),
      err('Substance over form, as baskets are not true assets', 'Misread the nature of the item.', 'They are assets, but of no importance to a reader.'),
      err('None, as every asset has to be capitalised', 'Applied the rule to a trifle.', 'Standards are meant for material items.'),
    ],
    why: 'An item is material if knowledge of it might influence the decisions of a reader. This one could not.',
  },
  {
    stem: 'A company with profits of ₹ 40 crore made a small loan of ₹ 3,00,000 to a director, against the law. The accountant leaves it out of the notes as too small to matter. What is right?',
    correct: 'It is material by its nature, and should be shown',
    wrong: [
      err('It is not material, as it is tiny beside the profits', 'Judged by size alone.', 'The nature of an item can make it matter to a reader.', true),
      err('It is not material, as the director will repay it', 'Looked at the outcome.', 'Readers would want to know that the law was broken.'),
      err('It is material, but only the total of all loans is needed', 'Hid the point.', 'What matters to a reader is to whom the loan was made.'),
    ],
    why: 'The test is whether knowledge of the item might influence a reader. A small amount can do so by its nature.',
  },
  {
    stem: 'In a very good year a company values its goods far below cost, though they sell well above cost. It calls this prudence, “to have something for a bad year”. What is right?',
    correct: 'It is wrong, as prudence does not allow hidden reserves',
    wrong: [
      err('It is right, as a lower profit is always the safer one', 'Took prudence for deliberate understatement.', 'The accounts would not give a true and fair view.', true),
      err('It is right, if the notes mention that goods are undervalued', 'Relied on disclosure.', 'Disclosure cannot cure a wrong treatment.'),
      err('It is wrong, as goods are always valued at selling price', 'Replaced one error by another.', 'Goods are valued at cost or net realisable value, whichever is lower.'),
    ],
    why: 'The first aim is a true and fair view. Prudence guards against overstatement, and does not call for deliberate understatement.',
  },
  {
    stem: 'A company charges no depreciation on its factory. A clear note says: “It is our policy not to depreciate buildings.” Does the note make the accounts right?',
    correct: 'No, as disclosure cannot cure a wrong treatment',
    wrong: [
      err('Yes, as a policy that is disclosed becomes acceptable', 'Took disclosure for a remedy.', 'The building wears out, and the charge is missing.', true),
      err('Yes, if the same note appears each year', 'Relied on consistency.', 'A wrong treatment does not become right by being repeated.'),
      err('Yes, as a company may choose its policies freely', 'Overlooked the standards.', 'The choice lies between acceptable policies only.'),
    ],
    why: 'AS 1 says that disclosing a policy, or a change in it, does not remedy a wrong or inappropriate treatment.',
  },
];

// ---------------------------------------------------------------- c7: disclosing and changing

const DISCLOSE: Fact[] = [
  fact('All significant accounting policies are disclosed.', 'Only accounting policies that have changed are disclosed.', 'A reader needs them to follow the figures.'),
  fact('The note on accounting policies is a part of the financial statements.', 'The note on accounting policies is a leaflet outside the financial statements.', 'Without it the statements cannot be properly understood.'),
  fact('Accounting policies are normally disclosed in one place.', 'Accounting policies are normally scattered over the notes, one beside each item.', 'A reader finds them more easily that way.'),
  fact('A fundamental assumption is disclosed only if it is not followed.', 'A fundamental assumption is disclosed every year, even when it is followed.', 'Readers take the three assumptions for granted.'),
  fact('For a material change of policy, the amount of the effect is disclosed so far as it can be found.', 'For a material change of policy, it is enough to say that profit is higher or lower.', 'The reader should see how far the change has moved the figures.'),
  fact('If the effect of a policy change cannot be found, that fact is stated.', 'If the effect of a policy change cannot be found, the change is left unmentioned.', 'Silence would mislead the reader.'),
  fact('A change that will matter only in later years is disclosed in the year it is made.', 'A change that will matter only in later years is disclosed when its effect comes.', 'The reader is warned in good time.'),
];

const CHANGE: Fact[] = [
  fact('A policy may be changed if a standard or a law requires it.', 'A policy may be changed whenever the change would raise the profit.', 'The other good ground is a more appropriate presentation.'),
  fact('In doubt between a change of policy and a change of estimate, it is treated as a change of estimate.', 'In doubt between a change of policy and a change of estimate, it is treated as a change of policy.', 'AS 5 lays this down, with proper disclosure.'),
  fact('A change of estimate affects this year and later years.', 'A change of estimate leads to new accounts for earlier years.', 'The old estimate was right on the facts then known.'),
  fact('Changing the method of depreciation is a change of estimate under AS 10.', 'Changing the method of depreciation is a change of policy under AS 10.', 'The method follows the expected pattern of use, which is an estimate.'),
  fact('A first policy for a new kind of transaction is not a change of policy.', 'A first policy for a new kind of transaction is a change of policy.', 'Nothing was there before that could be changed.'),
  fact('Under AS 5, a prior period item is shown separately in this year’s profit and loss.', 'Under AS 5, a prior period item is corrected by reopening the old accounts.', 'The reader sees its effect on this year’s result.'),
];

type Ch = 'policy' | 'estimate' | 'error' | 'fresh';
const CHANGES = {
  policy: { label: 'Change of accounting policy', means: 'One acceptable principle or method gives way to another.' },
  estimate: { label: 'Change of accounting estimate', means: 'A figure that had to be judged is judged afresh, on new facts.' },
  error: { label: 'Prior period item: an error or omission', means: 'Earlier accounts were wrong on the facts that were known or available then.' },
  fresh: { label: 'None: a policy for a new kind of event', means: 'Nothing like it has happened before, or it did not matter before.' },
} as const;
const CHANGE_ITEMS: Item<Ch>[] = [
  item('The cost of goods was found by FIFO, and is now found by weighted average.', 'policy', 'estimate', 'Both are accepted formulas, and one has given way to the other.', 'Cost of goods by weighted average in place of FIFO'),
  item('Land used to be carried at cost. The whole class is now carried at revalued amounts.', 'policy', 'error', 'The cost model has given way to the revaluation model.', 'Land at revalued amounts in place of cost'),
  item('Grants for machines used to be taken off their cost. They are now kept as deferred income.', 'policy', 'fresh', 'AS 12 allows both methods, and one has given way to the other.', 'Grants kept as deferred income in place of being taken off cost'),
  item('A machine was thought to last ten years in all. Its total life is now put at seven.', 'estimate', 'policy', 'The life of an asset is a matter of judgement, made afresh on new facts.', 'A machine’s life cut from ten years to seven'),
  item('The provision for doubtful debts is raised from 2% to 4%, as customers have begun to pay late.', 'estimate', 'error', 'The method is the same. The facts have changed.', 'Provision for doubtful debts raised from 2% to 4%'),
  item('Depreciation passes from the straight line to the reducing balance, as the machine now loses most of its use early.', 'estimate', 'policy', 'AS 10 takes the method as an estimate of the pattern of use.', 'Straight line replaced by reducing balance as the pattern of use changed'),
  item('Rent for last year was left out of the books by an oversight.', 'error', 'estimate', 'The facts were there last year, and were missed.', 'Rent of last year left out by an oversight'),
  item('Two sheets of last year’s stock list were added twice.', 'error', 'policy', 'It is a mistake in arithmetic.', 'Two sheets of last year’s stock list added twice'),
  item('A repair bill of last year was recorded as a new machine by mistake.', 'error', 'policy', 'A rule was wrongly applied to known facts.', 'A repair bill of last year recorded as a machine'),
  item('The company takes its first loan in dollars, and adopts a policy for exchange differences.', 'fresh', 'policy', 'No policy for such loans existed before.', 'A policy adopted with the first dollar loan'),
  item('The company starts its first pension scheme, and adopts a policy for the cost.', 'fresh', 'policy', 'The event is new, so the policy replaces nothing.', 'A policy adopted with the first pension scheme'),
];

// ---------------------------------------------------------------- c8: compared with Ind AS

const COMPARE: Fact[] = [
  fact('AS 1 asks for significant accounting policies. Ind AS ask for material accounting policy information.', 'Ind AS ask for significant accounting policies. AS 1 asks for material accounting policy information.', 'The wording of Ind AS changed from 1 April 2023, to cut out standard phrases that help nobody.'),
  fact('Ind AS 8 applies a voluntary change of policy to earlier periods too, where practicable.', 'Ind AS 8 applies a voluntary change of policy to later periods only.', 'The comparative figures are restated as if the new policy had always been there.'),
  fact('Ind AS 8 corrects a material error of the past by restating the earlier figures.', 'Ind AS 8 takes a material error of the past to this year’s profit.', 'AS 5, by contrast, shows a prior period item in this year’s profit and loss.'),
  fact('AS 5 speaks of extraordinary items. Ind AS 1 does not allow any item to be called so.', 'Ind AS 1 speaks of extraordinary items. AS 5 does not allow any item to be called so.', 'Ind AS 1 takes the view that all items come from the business and its risks.'),
  fact('Ind AS ask for an explicit statement that the accounts comply with Ind AS.', 'Ind AS leave it to the reader to find out which standards were followed.', 'The statement is made without reservation in the notes.'),
  fact('Ind AS 118 replaces Ind AS 1 for years beginning on or after 1 April 2027.', 'Ind AS 118 replaces AS 1 for years beginning on or after 1 April 2027.', 'It was notified in December 2026, and is about presentation and disclosure under Ind AS.'),
  fact('A change of estimate looks forward under both AS 5 and Ind AS 8.', 'A change of estimate leads to restated figures under Ind AS 8.', 'On this point the two agree.'),
];

export const wordTemplates: Template[] = [
  classifyTemplate({ id: 'A59.which-body', conceptId: 'c1', difficulty: 'easy', cats: BODIES, items: BODY_ITEMS, ask: 'Choose one.', hints: ['For companies there are three steps: recommend, examine, prescribe.'] }),
  factTemplate({ id: 'A59.true-gaap', conceptId: 'c1', difficulty: 'easy', about: 'GAAP and accounting standards', facts: GAAP, hints: ['Think of what standards are for, and of how far they go.'] }),
  factTemplate({ id: 'A59.true-smc', conceptId: 'c2', difficulty: 'medium', about: 'small and medium-sized companies (SMCs), under the rules in force since 1 April 2021,', facts: SMC, hints: ['Look at turnover, borrowings, listing, kind of business and the group.'] }),
  matchTemplate({ id: 'A59.match-terms', conceptId: 'c3', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: TERMS, hints: ['Start with the term you are surest of.'] }),
  factTemplate({ id: 'A59.true-convergence', conceptId: 'c3', difficulty: 'medium', about: 'Ind AS and convergence', facts: CONVERGE, hints: ['Close to IFRS, or the same as IFRS?'] }),
  factTemplate({ id: 'A59.true-road-map', conceptId: 'c4', difficulty: 'medium', about: 'who applies Ind AS', facts: ROAD, hints: ['Listing, net worth, group, and what was applied before.'] }),
  sceneTemplate({ id: 'A59.does-ind-as-apply', conceptId: 'c4', difficulty: 'complex', scenes: APPLY, hints: ['What kind of company is it? Then look at listing, net worth, group and past practice.'] }),
  classifyTemplate({ id: 'A59.which-assumption', conceptId: 'c5', difficulty: 'easy', cats: ASSUMPTIONS, items: ASS_ITEMS, ask: 'Which fundamental accounting assumption is at work here?', hints: ['The three assumptions are about the future of the business, sameness of methods, and time.'] }),
  pickTemplate({
    id: 'A59.pick-by-assumption', conceptId: 'c5', difficulty: 'medium', cats: ASSUMPTIONS, items: ASS_ITEMS,
    asks: { going: 'Which of these rests on the assumption of a **going concern**?', same: 'Which of these is an example of **consistency**?', accrual: 'Which of these is an example of **accrual**?', choice: 'Which of these does **not** come from a fundamental assumption, but from a consideration in choosing policies?' },
    hints: ['Ask of each: is it about the future of the business, about the same method, or about the right period?'],
  }),
  sceneTemplate({ id: 'A59.choosing-a-policy', conceptId: 'c6', difficulty: 'medium', scenes: CHOOSE, hints: ['Prudence, substance over form, and materiality all serve a true and fair view.'] }),
  factTemplate({ id: 'A59.true-disclosure', conceptId: 'c7', difficulty: 'medium', about: 'disclosure under AS 1', facts: DISCLOSE, hints: ['What does a reader need in order to follow the figures?'] }),
  classifyTemplate({ id: 'A59.policy-estimate-or-error', conceptId: 'c7', difficulty: 'medium', cats: CHANGES, items: CHANGE_ITEMS, ask: 'What is this, under AS 5?', hints: ['Has a method changed, or a judgement? Or was something wrong before?'] }),
  pickTemplate({
    id: 'A59.pick-by-change', conceptId: 'c7', difficulty: 'complex', cats: CHANGES, items: CHANGE_ITEMS,
    asks: { policy: 'Which of these is a **change of accounting policy**?', estimate: 'Which of these is a **change of accounting estimate**?', error: 'Which of these is a **prior period item**?', fresh: 'Which of these is **no change at all**, as the event is new to the company?' },
    hints: ['Ask of each: were the old accounts wrong, or right on the facts of their time?'],
  }),
  statementsTemplate({ id: 'A59.statements-changes', conceptId: 'c7', difficulty: 'complex', about: 'changes of policies and estimates under the Accounting Standards (AS)', facts: CHANGE, hints: ['Look at each one alone: is the past reopened, or not?'] }),
  factTemplate({ id: 'A59.compared-with-ind-as', conceptId: 'c8', difficulty: 'complex', about: 'accounting policies and presentation under AS and under Ind AS', facts: COMPARE, hints: ['Which set looks back and restates, and which does not?'] }),
  tfTemplate({ id: 'A59.tf-ind-as', conceptId: 'c8', difficulty: 'easy', facts: COMPARE, hints: ['Which set of standards does the statement speak of?'] }),
].map((t) => twoMarks(t as Template));
