/** V16 word templates: parties, kinds of certificates, benefits, the path of a deal, protections, and the RBI’s rules. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, twoMarks, type Category, type Fact, type Item, type Scene } from './V16.shared';

type W = 'originator' | 'spe' | 'servicer' | 'trustee' | 'investor' | 'rater' | 'obligor' | 'helper' | 'arranger';
const WHO: Record<W, Category> = {
  originator: { label: 'Originator', means: 'The originator has given the loans and sells them.', chosen: 'Took it for the one who sells the loans.' },
  spe: { label: 'Special purpose entity', means: 'The special purpose entity buys the pool and issues the certificates.', chosen: 'Took it for the one who holds the pool and issues certificates.' },
  servicer: { label: 'Servicer', means: 'The servicer collects from the borrowers and passes the money on.', chosen: 'Took it for the one who collects.' },
  trustee: { label: 'Trustee', means: 'The trustee guards the rights of the investors.', chosen: 'Took it for the guard of the investors.' },
  investor: { label: 'Investor', means: 'The investor buys certificates and lives on what the pool brings.', chosen: 'Took it for the buyer of certificates.' },
  rater: { label: 'Rating agency', means: 'The rating agency gives an opinion on how safe each class is.', chosen: 'Took it for the one who grades the classes.' },
  obligor: { label: 'Obligor', means: 'The obligor owes the loan in the pool.', chosen: 'Took it for the one who owes the money.' },
  helper: { label: 'Provider of credit enhancement', means: 'The provider of credit enhancement promises to cover some of the losses.', chosen: 'Took it for the one who covers losses.' },
  arranger: { label: 'Arranger', means: 'The arranger plans the deal and brings the parties together.', chosen: 'Took it for the planner of the deal.' },
};
const PARTIES: Item<W>[] = [
  item('A finance company has given 9,000 tractor loans. It sells them in one lot.', 'originator', 'servicer', 'It has made the loans and gives them away.'),
  item('A trust owns nothing but one pool of loans. It has no staff, and it pays the holders of its certificates.', 'spe', 'trustee', 'It exists for this one purpose: to hold the pool and to issue certificates.'),
  item('A firm sends out reminders, takes in the instalments and gets 0.5% of the pool a year for it.', 'servicer', 'trustee', 'It is paid for collecting.'),
  item('A company checks each month whether the money has been shared out as agreed. If not, it acts for the holders of the certificates.', 'trustee', 'servicer', 'It watches over the deal for the investors.'),
  item('A pension fund buys the safest certificates of a pool of home loans.', 'investor', 'helper', 'It gives money and waits for interest and principal.'),
  item('A company studies how many loans of this kind have failed in ten years, and gives class A a grade.', 'rater', 'arranger', 'It judges, but it neither buys nor sells.'),
  item('A driver pays ₹ 9,400 a month for a taxi. The loan now belongs to a trust, which the driver may not even know.', 'obligor', 'investor', 'The driver owes the money on which all rests.'),
  item('A bank promises to pay up to ₹ 6 crore if the losses of the pool are larger than expected.', 'helper', 'investor', 'It makes the certificates safer by its promise.'),
  item('An investment bank works out the classes, finds a trustee and looks for buyers.', 'arranger', 'rater', 'It plans the deal and brings all sides together.'),
  item('A housing company wants to lend more but has no money left. It picks 2,000 good loans and parts with them.', 'originator', 'arranger', 'The loans are its own work, and it sells them to get money.'),
  item('The lender has sold its loans, but it still takes the calls of borrowers and keeps the accounts, for a fee.', 'servicer', 'originator', 'In this task, it works for the trust and no longer for itself.'),
  item('An insurance company gets a premium. In return it will pay if class B loses money.', 'helper', 'rater', 'It takes over a risk for a price.'),
  item('A small company holds the title to 4,000 car loans. If the lender that sold them fails, its creditors cannot touch them.', 'spe', 'originator', 'It is built so that the failure of the seller does not reach the pool.'),
  item('A mutual fund puts ₹ 40 crore into class B, as it pays more than class A.', 'investor', 'originator', 'It accepts more risk for a higher return.'),
];

type K = 'pass' | 'pay' | 'io' | 'po' | 'paper' | 'clo' | 'cbo' | 'mbs';
const KINDS: Record<K, Category> = {
  pass: { label: 'Pass-through certificate', means: 'A pass-through certificate hands on what borrowers pay, as it comes in, in equal shares.', chosen: 'Took it for a certificate that hands on all payments as they come.' },
  pay: { label: 'Pay-through certificate', means: 'Pay-through certificates come in classes with their own dates, and the trust smooths the payments.', chosen: 'Took it for one of several classes with fixed dates.' },
  io: { label: 'Interest-only certificate', means: 'An interest-only certificate gets only the interest that borrowers pay.', chosen: 'Took it for a claim on interest alone.' },
  po: { label: 'Principal-only certificate', means: 'A principal-only certificate gets only the principal that borrowers pay back.', chosen: 'Took it for a claim on principal alone.' },
  paper: { label: 'Asset-backed commercial paper', means: 'Asset-backed commercial paper runs for some months and is mostly renewed when it falls due.', chosen: 'Took it for short paper that is renewed again and again.' },
  clo: { label: 'Collateralised loan obligation', means: 'A collateralised loan obligation is backed by loans to companies.', chosen: 'Took it for notes backed by loans to companies.' },
  cbo: { label: 'Collateralised bond obligation', means: 'A collateralised bond obligation is backed by bonds of companies.', chosen: 'Took it for notes backed by bonds.' },
  mbs: { label: 'Mortgage-backed security', means: 'A mortgage-backed security is backed by loans on houses and other buildings.', chosen: 'Took it for a security backed by loans on buildings.' },
};
const PAPERS: Item<K>[] = [
  item('All holders own an equal share of one pool. Each month they get whatever borrowers have paid, less a fee.', 'pass', 'pay', 'There is one kind of holder, and the payments are handed on as they come.'),
  item('A trust issues notes for two, five and nine years on one pool. If borrowers pay early, it invests the money until the next date.', 'pay', 'pass', 'There are several terms, and the trust stands between borrowers and holders.'),
  item('The holder gets nothing but the interest part of each instalment. If all borrowers repaid tomorrow, the payments would stop.', 'io', 'po', 'Without a debt there is no interest.'),
  item('The holder has paid ₹ 64 for a claim on ₹ 100 of principal. The sooner borrowers repay, the better.', 'po', 'io', 'It is bought below its face value and bears no interest.'),
  item('A vehicle buys bills of several firms. It pays for them with paper of 90 days, and sells new paper when the old falls due.', 'paper', 'pay', 'Its own debt is short and has to be renewed.'),
  item('A fund company packs 120 bank loans to heavily indebted companies into one trust and sells classes of notes.', 'clo', 'cbo', 'Loans to companies stand behind the notes.'),
  item('A trust buys bonds of 80 companies and issues three classes of notes on them.', 'cbo', 'clo', 'The assets behind the notes are bonds.'),
  item('The notes are backed by 6,000 loans on flats, each secured by the flat.', 'mbs', 'clo', 'Loans on homes stand behind them.'),
  item('A pool of tractor loans has 500 equal certificates. In a month in which many farmers pay early, each holder gets more principal.', 'pass', 'po', 'Early payments reach the holders at once.'),
  item('When market rates rise, borrowers keep their cheap loans longer. This paper then often gains in value.', 'io', 'po', 'It lives on interest, and longer loans bring more of it.'),
  item('Shops and offices are the security for the loans behind these notes.', 'mbs', 'cbo', 'Loans on commercial buildings count here as well.'),
  item('Class A gets principal first, class B only after class A has been paid in full. Each class has its own expected term.', 'pay', 'pass', 'One pool is cut into classes with different terms.'),
  item('Falling market rates make borrowers repay, and this paper gains twice: its money comes sooner and is discounted less.', 'po', 'io', 'It lives on principal alone.'),
];

const BENEFITS: Fact[] = [
  fact('By securitising loans, a lender gets money for new loans before the old ones are repaid.', 'By securitising loans, a lender has to wait for new money until the old loans are repaid.', 'The trust pays for the pool at once with the money of the investors.'),
  fact('The best class can be graded higher than the lender itself.', 'No class can be graded higher than the lender itself.', 'The grade rests on the pool and its cushions, not on the health of the lender.'),
  fact('If most of the risk really passes on, the lender needs less capital for the loans sold.', 'If most of the risk really passes on, the lender needs more capital for the loans sold.', 'Capital is there to bear losses, and these now fall on others.'),
  fact('Long loans paid for with short deposits are a risk, and selling the loans makes this gap smaller.', 'Selling long loans to a trust makes the gap between long loans and short deposits larger.', 'The loans leave the books together with the risk of their long term.'),
  fact('Investors can put money into home or car loans without lending to a single borrower themselves.', 'Investors who buy certificates have to choose and check each borrower themselves.', 'The pool, the grade and the servicer do this work.'),
  fact('For a small pool, the costs of rating, trust and contracts can eat up the whole gain.', 'For a small pool, securitisation is cheapest, as there is less to be checked.', 'Many of these costs are the same for each size.'),
  fact('Securitisation turns claims that are hard to sell one by one into papers that investors can buy.', 'Securitisation turns papers that are easy to sell into claims on single borrowers.', 'It goes from many small loans to a few standard papers.'),
  fact('A lender who sells its best loans may be left with the weaker ones on its own books.', 'A lender who sells its best loans has better loans left on its own books.', 'Investors like good loans, and the rest stays behind.'),
  fact('Investors in different classes of one pool can choose between more safety and more return.', 'All classes of one pool have the same safety and the same return.', 'The classes differ in who bears a loss first.'),
];

const PATH: Fact[] = [
  fact('The pool must be sold in such a way that creditors of a failed lender cannot reach it.', 'The pool must stay open to the creditors of the lender, so that nobody loses if it fails.', 'Investors rely on the pool alone. This is called being bankruptcy remote.'),
  fact('Often the lender goes on collecting as servicer, so borrowers may notice nothing.', 'Borrowers have to sign a new loan with each investor.', 'Their contract stays the same, and only the owner of the claim changes.'),
  fact('Losses go up from the lowest class to the highest.', 'Losses go down from the highest class to the lowest.', 'The junior class is paid for bearing them first.'),
  fact('With payment in order of rank, the senior class is paid back first.', 'With payment in order of rank, the junior class is paid back first, as it bears most risk.', 'The senior class ranks first for money and last for losses.'),
  fact('A clean-up call lets the lender buy back the last small rest of a pool.', 'A clean-up call lets investors give failed loans back to the lender at any time.', 'For a tiny rest, the running costs of the trust would be too high.'),
  fact('The trust pays for the loans with the money that investors give for the certificates.', 'The trust pays for the loans with its own savings and sells certificates later for a profit.', 'It has no money of its own.'),
  fact('If a borrower gets into trouble, a trust has less freedom than a bank to grant new terms.', 'If a borrower gets into trouble, a trust can grant new terms more freely than a bank.', 'Servicer and trustee are bound by the contracts with the investors.'),
  fact('The grade of a class rests on the expected losses of the pool and on the cushions in front of it.', 'The grade of a class rests on the interest that it pays.', 'Interest is the price of risk, not its measure.'),
  fact('A pass-through certificate moves the risk of early repayment to the investors.', 'A pass-through certificate leaves the risk of early repayment with the lender.', 'Whatever borrowers pay is handed on at once.'),
];

type P = 'own' | 'over' | 'spread' | 'cash' | 'outside' | 'liquid';
const SHIELDS: Record<P, Category> = {
  own: { label: 'Subordination (inside the deal)', means: 'With subordination, a lower class stands in front of a higher one.', chosen: 'Took it for a lower class that bears losses first.' },
  over: { label: 'Over-collateralisation (inside the deal)', means: 'With over-collateralisation, the loans in the pool are worth more than the certificates.', chosen: 'Took it for a pool that is larger than the certificates.' },
  spread: { label: 'Excess spread (inside the deal)', means: 'Excess spread is interest of the pool that is left after interest on the certificates and fees.', chosen: 'Took it for interest that is left over.' },
  cash: { label: 'Cash reserve (inside the deal)', means: 'A cash reserve is money set aside on the first day for later losses.', chosen: 'Took it for money that was set aside.' },
  outside: { label: 'Guarantee of a third party (from outside)', means: 'With a guarantee, a bank or an insurer from outside promises to pay.', chosen: 'Took it for a promise from outside.' },
  liquid: { label: 'Liquidity facility (for late payments)', means: 'A liquidity facility lends money for a gap in time. It does not cover a loss.', chosen: 'Took it for help with payments that come late.' },
};
const HELP: Item<P>[] = [
  item('Class B of ₹ 30 crore loses its money before class A loses a rupee.', 'own', 'outside', 'The lower class is the cushion of the higher one.'),
  item('The trust holds loans of ₹ 108 crore, and has issued certificates for ₹ 100 crore.', 'over', 'own', 'Loans worth ₹ 8 crore can fail before the certificates are touched.'),
  item('Borrowers pay 13%. After 8% for the holders and 1% for the servicer, 4% are left to make good losses.', 'spread', 'cash', 'It comes from the running interest of the pool.'),
  item('On the first day, ₹ 5 crore of the proceeds are put into a bank account that may be used for losses only.', 'cash', 'over', 'Money lies ready from the start.'),
  item('An insurer promises to pay if class A does not get its money.', 'outside', 'own', 'The promise comes from someone who has no part in the pool.'),
  item('A bank lends the trust the money for one payment, since instalments come in ten days late. It gets the money back first.', 'liquid', 'outside', 'The bank bridges a delay. No loss is covered.'),
  item('The lender keeps the lowest class itself. It gets its money only if all others have been paid.', 'own', 'cash', 'The lower rank protects the others, whoever holds it.'),
  item('For each ₹ 100 of notes, invoices of ₹ 120 are handed over.', 'over', 'spread', 'The pool is larger than the debt of the trust.'),
  item('In good months, the interest that is not needed is held back until a fixed sum is reached, and only then paid to the lender.', 'spread', 'outside', 'The source is interest that is left over.'),
  item('A foreign bank with a very good grade gives a letter of credit for 7% of the pool.', 'outside', 'liquid', 'It pays for losses, and it stands outside the deal.'),
  item('The lender deposits 3% of the pool in cash with the trustee, to be paid back if no losses occur.', 'cash', 'outside', 'It is money that lies ready, and not a mere promise.'),
  item('A strike closes the banks for a week. A credit line makes sure that holders are paid on the day.', 'liquid', 'cash', 'The money is only late.'),
];

type L = 'ok' | 'again' | 'synth' | 'card' | 'bad' | 'young' | 'short';
const RULES: Record<L, Category> = {
  ok: { label: 'It may go ahead', means: 'Sound loans that have been held long enough may be sold to a trust.', chosen: 'Took it for a plan without a fault.' },
  again: { label: 'Not allowed: a second securitisation', means: 'Certificates of a securitisation may not be put into another pool.', chosen: 'Took it for a pool made of certificates.' },
  synth: { label: 'Not allowed: risk moved without a sale', means: 'A synthetic deal moves the risk by a contract while the loans stay. It is not allowed.', chosen: 'Took it for a deal without a sale of loans.' },
  card: { label: 'Not allowed: revolving credit', means: 'Credit that is drawn and repaid again and again may not be securitised.', chosen: 'Took it for credit that goes up and down.' },
  bad: { label: 'Not allowed: loans in default', means: 'Only standard loans may be put into such a pool.', chosen: 'Took it for a pool of loans in default.' },
  young: { label: 'Not yet allowed: held for too short a time', means: 'A loan must have been held for 3 months, or for 6 months if it runs for more than two years.', chosen: 'Took it for loans that are too young.' },
  short: { label: 'Not allowed: less than a year left', means: 'Loans with less than 365 days left may not be put into a pool.', chosen: 'Took it for loans that end too soon.' },
};
const PLANS: Item<L>[] = [
  item('A pool of five-year car loans. All were given 14 months ago and are paid on time.', 'ok', 'young', 'They are sound, old enough, and have years to run.'),
  item('Class B certificates of nine earlier deals are to be the assets of a new trust.', 'again', 'ok', 'The pool would consist of securitised paper.'),
  item('The bank keeps its truck loans. A trust sells notes and promises to pay the bank if truck loans fail.', 'synth', 'ok', 'No loan is sold. Only the risk moves.'),
  item('A pool of dues on credit cards.', 'card', 'short', 'Holders draw and repay as they like.'),
  item('A pool of home loans on which nothing has been paid for eight months.', 'bad', 'ok', 'These are not standard loans any more. They may be sold to an asset reconstruction company.'),
  item('A pool of four-year loans on machines. The bank gave them two months ago.', 'young', 'ok', 'Loans of more than two years have to be held for six months first.'),
  item('A pool of 20-year home loans, paid on time for three years. The bank keeps 5% of the risk.', 'ok', 'short', 'For home loans, a share of 5% is enough.'),
  item('Three-year loans, given 29 months ago. The last instalment falls due in seven months.', 'short', 'young', 'Fewer than 365 days are left.'),
  item('A pool of cash credit accounts of shopkeepers.', 'card', 'bad', 'The limit is drawn and repaid from day to day.'),
  item('Senior certificates of a home loan deal are pooled and cut into three new classes.', 'again', 'synth', 'Even senior certificates may not be securitised once more.'),
  item('A pool of 18-month personal loans, given one month ago.', 'young', 'short', 'Even for loans of up to two years, three months are needed.'),
  item('Education loans of seven years, given two years ago and paid on time. The bank keeps 10% of the risk.', 'ok', 'young', 'All conditions named here are met.'),
  item('By a contract alone, the bank passes on the risk of a pool of home loans. The loans stay on its books.', 'synth', 'again', 'Without a true sale it is a synthetic deal.'),
  item('A pool of tractor loans, of which a third are classed as non-performing.', 'bad', 'ok', 'Each loan in the pool must be a standard one.'),
];

const EARLY: Fact[] = [
  fact('When market rates fall, more borrowers repay early and take a cheaper loan.', 'When market rates fall, fewer borrowers repay early, as their loans become cheaper.', 'An old loan at a fixed rate is dear when new ones are cheap.'),
  fact('Early repayment hurts holders of interest-only certificates.', 'Early repayment helps holders of interest-only certificates.', 'A loan that has been paid back bears no interest.'),
  fact('Early repayment helps holders of principal-only certificates.', 'Early repayment hurts holders of principal-only certificates.', 'They paid less than the face value and get it sooner.'),
  fact('Investors in pass-through certificates often get money back early when they can only invest it at lower rates.', 'Investors in pass-through certificates often get money back early when they can invest it at higher rates.', 'Borrowers repay above all when rates have fallen.'),
  fact('When rates rise, borrowers keep old loans longer, and the money of investors is tied up for longer.', 'When rates rise, borrowers repay old loans sooner, and the money of investors comes back faster.', 'A cheap old loan is worth keeping.'),
  fact('Classes that are paid in order of rank spread the risk of early repayment unevenly.', 'Classes that are paid in order of rank all bear the same risk of early repayment.', 'The first class takes the first payments, early or not.'),
  fact('An investor who pays more than the face value loses by early repayment.', 'An investor who pays more than the face value gains by early repayment.', 'Only the face value comes back, and the extra price is lost.'),
  fact('With loans at a floating rate, falling market rates give borrowers less reason to repay early.', 'With loans at a floating rate, falling market rates give borrowers more reason to repay early.', 'Their own rate falls as well.'),
];

const LAW: Fact[] = [
  fact('Under the RBI’s rules, a bank that sells a pool must keep a part of its risk.', 'Under the RBI’s rules, a bank that sells a pool must pass on all of its risk.', 'It shall go on choosing its borrowers with care.'),
  fact('For home loans, the part of the risk that a bank must keep is 5%, however long they run.', 'For home loans, the part of the risk that a bank must keep is 10%, since they run for many years.', '10% is the share for other loans of more than 24 months.'),
  fact('A bank may not cover the part of the risk that it must keep by a contract with somebody else.', 'A bank may cover the part of the risk that it must keep by a contract with somebody else.', 'Then it would bear nothing, and the rule would be empty.'),
  fact('Under the RBI’s rules, a single loan may also be turned into certificates of several classes.', 'Under the RBI’s rules, a pool needs at least a hundred loans.', 'The mark of securitisation is two or more classes with different risk.'),
  fact('A profit that is only expected from later interest may not be booked as income before the cash has come.', 'A profit that is only expected from later interest is booked as income on the day of the sale.', 'The RBI’s rules let the lender book it only when it is received in cash.'),
  fact('The trust may not carry the name of the bank that sells the loans.', 'The trust must carry the name of the bank that sells the loans.', 'Investors should not think that the bank stands behind it.'),
  fact('Loans in default are sold to asset reconstruction companies, which issue security receipts.', 'Loans in default are put into the same pools as standard loans, in the lowest class.', 'The law of 2002 on recovering such debts gives them a way of their own.'),
  fact('If a deal is offered to 50 or more investors, the certificates have to be listed.', 'If a deal is offered to 50 or more investors, the certificates may not be listed.', 'SEBI’s regulations then apply as well.'),
  fact('Each investor has to put in at least ₹ 1 crore when RBI-regulated lenders sell a pool in this way.', 'Each investor may put in at most ₹ 1 crore when RBI-regulated lenders sell a pool in this way.', 'The papers are meant for large investors who can judge the risk.'),
  fact('The price of the pool must reach the bank in cash by the time the loans are transferred.', 'The price of the pool may reach the bank in parts over the life of the loans.', 'Else the bank would still bear the risk that the trust does not pay.'),
];

const SCENES: Scene[] = [
  {
    stem: 'A lender sells a pool to a trust. A year later the lender fails. Its creditors want the instalments that still come in from this pool. Who gets them?',
    correct: 'The investors, as the trust has bought the pool',
    wrong: [
      err('The creditors, as the lender has made the loans', 'Forgot the sale.', 'After a true sale, the loans belong to the trust.', true),
      err('Creditors and investors, in proportion to their claims', 'Made up a sharing.', 'The pool is kept apart from the failure of the lender.'),
      err('The borrowers, as their lender does not exist any more', 'Let the debt vanish.', 'They owe the same sums, now to the trust.'),
    ],
    why: 'This is why a separate entity is set up. It is as far as possible bankruptcy remote.',
  },
  {
    stem: 'A lender knows that it will sell all its loans within months and keep no risk. Over the years, more and more of the loans fail. What is the most likely cause?',
    correct: 'It no longer has a reason to choose borrowers with care',
    wrong: [
      err('Investors choose the borrowers, and they lack experience', 'Gave the choice to the wrong side.', 'Investors never see the borrowers.', true),
      err('Loans become riskier by being sold to a trust', 'Took the sale for the cause.', 'The same borrower owes the same money before and after.'),
      err('The servicer gets a fee and lets loans fail to earn it', 'Blamed the collector.', 'A fee on the pool falls when loans fail.'),
    ],
    why: 'Who bears no loss takes less care. So regulators make the lender keep a part of the risk and hold the loans for some months first.',
  },
  {
    stem: 'A trust issues class A for 80% and class B for 20% of a pool. The arranger suggests 95% and 5% instead, as class A is cheaper. Loans and losses stay the same. What will the rating agency say?',
    correct: 'Class A has lost most of its cushion and gets a lower grade',
    wrong: [
      err('Nothing, as the loans in the pool are still the same', 'Looked at the pool only.', 'The grade also depends on the cushion in front of a class.', true),
      err('Class A gets a higher grade, as it is larger now', 'Took size for safety.', 'It is larger just because it has taken in loans without protection.'),
      err('Class B gets a higher grade, as it is smaller now', 'Took a small class for a safe one.', 'A thin class is used up by a small loss.'),
    ],
    why: 'Cheap money of class A has its price: enough lower classes in front of it.',
  },
  {
    stem: 'A vehicle holds home loans of 20 years and pays for them with paper of 90 days. No loan fails. Still, one day it cannot pay. What has happened?',
    correct: 'Nobody bought new paper when the old fell due',
    wrong: [
      err('The home loans were repaid too early by the borrowers', 'Turned the trouble round.', 'Early repayment would have brought cash.', true),
      err('The lowest class had been used up by losses', 'Looked for losses.', 'No loan has failed here.'),
      err('The interest of the loans was lower than that of the paper', 'Looked at interest only.', 'This would eat up the margin slowly. It would not stop all payments in one day.'),
    ],
    why: 'Short money for long loans is a risk even with good loans. The RBI does not allow such deals to lenders in India.',
  },
  {
    stem: 'After six years, only 4% of a pool are left. Trustee, audit and servicer cost nearly as much as the interest that comes in. What do the contracts of many deals provide for here?',
    correct: 'The lender may buy back the rest by a clean-up call',
    wrong: [
      err('The investors have to pay the costs of the trust themselves', 'Put the burden on the wrong side.', 'They have bought certificates, and owe nothing more.', true),
      err('The borrowers have to repay the rest at once', 'Changed the loans.', 'Their contracts run on as before.'),
      err('The trust buys new loans until the pool is full again', 'Took it for a fund without an end.', 'A plain deal has one pool, which runs out.'),
    ],
    why: 'The option ends a deal that has become too small. The RBI allows it only if the lender need not use it and it does not serve to cover losses.',
  },
  {
    stem: 'A factory with a loan in a securitised pool has a bad year and asks for lower instalments. When the bank still held the loan, it granted such requests. Now the servicer refuses. What is the best reason?',
    correct: 'It is bound by the contracts with the investors',
    wrong: [
      err('It earns more if the factory fails', 'Suspected the servicer.', 'With a failed loan, its fee on the pool falls.', true),
      err('The factory has no claim on the pool', 'Mixed up owing and owning.', 'It asks for easier terms, and not for a share.'),
      err('A loan ends on the day on which it is sold', 'Let the loan end.', 'It goes on with a new owner.'),
    ],
    why: 'A bank can weigh up each case. A trust with many investors has only the freedom that its contracts give. This is one of the drawbacks for borrowers.',
  },
  {
    stem: 'A bank wants to cut its costs. It sells its best loans at a low rate of interest to investors. After three such deals, its other lenders ask for higher interest. Why?',
    correct: 'The loans that are left to serve them have become weaker',
    wrong: [
      err('A bank that sells loans has shown that it needs money', 'Took a common step for a cry for help.', 'Sound banks securitise as well, to fund new loans.', true),
      err('The trusts now rank before all other lenders of the bank', 'Mixed up two debts.', 'The trusts have no claim on the bank. They own their pools.'),
      err('The law forbids three deals within a few years', 'Made up a rule.', 'There is no such limit.'),
    ],
    why: 'What makes one class safe can make the rest of the bank riskier. So the gain should be judged for the bank as a whole.',
  },
  {
    stem: 'Rain fails in one state, and farmers there cannot pay their tractor loans. Of two pools with the same average borrower, one lost 2% and the other 19%. What is the likely difference?',
    correct: 'The second pool held most of its loans in this state',
    wrong: [
      err('The second pool had more loans than the first', 'Took a large number for a risk.', 'More loans in many places would lower the risk.', true),
      err('The second pool had a thicker lowest class', 'Mixed up the pool and the classes.', 'The classes share out a loss. They do not cause it.'),
      err('The second pool paid its servicer a lower fee', 'Looked at a small thing.', 'No servicer can collect from farmers without a harvest.'),
    ],
    why: 'A pool protects only if its loans do not fail for the same reason at the same time.',
  },
  {
    stem: 'A company issues bonds that are secured on its own machines. A manager calls this a securitisation. Is this right?',
    correct: 'No, as the company itself still owes the money',
    wrong: [
      err('Yes, as securities are issued against assets', 'Went by the word.', 'Here investors look to the company, and not to a pool of claims.', true),
      err('Yes, as machines are a better security than loans', 'Judged by the quality of the assets.', 'The point is who owes the money and who owns the assets.'),
      err('No, as bonds can never be backed by assets', 'Made up a rule.', 'Secured bonds are common.'),
    ],
    why: 'In a securitisation, claims are sold to a separate entity, and investors are paid out of these claims only.',
  },
  {
    stem: 'The senior class of a deal offers 7.5%, the junior class 16%. An investor says: “The junior class is simply the better bargain.” What is the best answer?',
    correct: 'Its 16% are a promise that the first losses will cut',
    wrong: [
      err('Yes, as both classes rest on the same loans', 'Looked at the pool only.', 'The same loans, but not the same place in the line.', true),
      err('No, as the junior class is paid before the senior one', 'Turned the order round.', 'The senior class is paid first.'),
      err('Yes, as the lender guarantees the interest of both', 'Expected a guarantee.', 'Investors are paid out of the pool.'),
    ],
    why: 'What it earns on average can be far below 16%. A high promised rate pays for a real chance of loss.',
  },
];

const words: Template[] = [
  classifyTemplate({ id: 'V16.who-is-it', conceptId: 'c2', difficulty: 'easy', cats: WHO, items: PARTIES, ask: 'Which party of a securitisation is this?', hints: ['Does it lend, hold, collect, watch, judge, owe or give money?'] }) as Template,
  matchTemplate({ id: 'V16.match-the-words-of-a-deal', conceptId: 'c2', difficulty: 'easy', intro: 'Match each term with its meaning.', heads: ['Term', 'Meaning'], pairs: [
    ['Obligor', 'Borrower whose loan is in the pool'],
    ['Originator', 'Lender who made the loans and sells them'],
    ['Special purpose entity', 'Trust or company that only holds the pool and issues the certificates'],
    ['Servicer', 'Party that collects the instalments for a fee'],
    ['Trustee', 'Party that watches over the rights of the investors'],
    ['Arranger', 'Party that plans the deal and finds the buyers'],
    ['Junior class', 'Certificates that bear the first losses'],
    ['Senior class', 'Certificates that are paid first'],
    ['Mezzanine class', 'Certificates between the first and the last in rank'],
    ['True sale', 'Transfer that keeps the pool safe if the seller fails'],
  ], hints: ['Start with the one you are sure of.'] }) as Template,
  factTemplate({ id: 'V16.true-of-the-benefits', conceptId: 'c1', difficulty: 'easy', about: 'the benefits and limits of securitisation', facts: BENEFITS, hints: ['Think of the lender’s cash, its risk and its costs.'] }) as Template,
  classifyTemplate({ id: 'V16.which-paper-is-it', conceptId: 'c6', difficulty: 'easy', cats: KINDS, items: PAPERS, ask: 'Which kind of paper is this?', hints: ['What stands behind it, and which part of the payments does the holder get?'] }) as Template,
  classifyTemplate({ id: 'V16.which-protection', conceptId: 'c5', difficulty: 'medium', cats: SHIELDS, items: HELP, ask: 'What kind of protection is this?', hints: ['Where does the money come from: the pool, the lender or somebody outside?'] }) as Template,
  factTemplate({ id: 'V16.true-of-the-path', conceptId: 'c3', difficulty: 'medium', about: 'the way from loans to certificates', facts: PATH, hints: ['Follow the loans, then the money.'] }) as Template,
  classifyTemplate({ id: 'V16.may-the-bank-do-this', conceptId: 'c8', difficulty: 'medium', cats: RULES, items: PLANS, ask: 'A bank in India wants to securitise this pool. By the RBI’s rules in force in December 2026, how does the plan stand?', hints: ['Are the loans sound, sold for good, old enough and long enough?'] }) as Template,
  statementsTemplate({ id: 'V16.three-statements-on-the-rules-in-india', conceptId: 'c8', difficulty: 'complex', about: 'securitisation by banks in India, as the rules stand in December 2026', facts: LAW, hints: ['Most of these rules want the sale to be real and the bank to stay careful.'] }) as Template,
  sceneTemplate({ id: 'V16.what-lies-behind-it', conceptId: 'c3', difficulty: 'complex', scenes: SCENES, hints: ['Ask who bears a loss and who owns the loans.'] }) as Template,
  tfTemplate({ id: 'V16.tf-early-repayment', conceptId: 'c7', difficulty: 'medium', facts: EARLY, hints: ['Why do borrowers repay early, and who is waiting for interest?'] }) as Template,
];
export const wordTemplates: Template[] = words.map(twoMarks);
