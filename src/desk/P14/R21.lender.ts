/** R21.d2: a case without sums. The plan of a young lending app is judged by the rules on digital lending, on data, on lending between persons and on payments; then cooperation with a bank, inclusion, or cyber risk. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Claim { say: string; right: boolean; why: string }
const MONEY: Claim[] = [
  { say: 'The bank pays each loan to us, and we send it on to the borrower within an hour.', right: false, why: 'The loan must go from the lender straight into the borrower’s own account. No account of the app firm may stand in between.' },
  { say: 'Borrowers pay nothing to us. The bank pays us for each loan.', right: true, why: 'The app firm is paid by the lender. So all costs of the borrower show up in the lender’s yearly rate.' },
  { say: 'We promise the bank to cover 20% of its loans if they go bad, so that it can approve faster.', right: false, why: 'Such a guarantee may cover 5% of the loans given at most. The bank should feel its own bad decisions.' },
  { say: 'If a borrower pays three times in time, we double the credit limit by ourselves.', right: false, why: 'A limit may be raised only when the borrower asks for it, and the request has to be examined and recorded.' },
];
const DATA: Claim[] = [
  { say: 'Our app reads the contacts and the call list, as the borrower ticks a box for this.', right: false, why: 'Contacts, files and call lists are closed for lending apps, even with consent. Such data was used to shame borrowers.' },
  { say: 'All data of borrowers lies on servers in India.', right: true, why: 'This is the rule. What is processed abroad has to be deleted there and brought back within a day.' },
  { say: 'We ask for the net-banking password of applicants, so that we can read their statements ourselves.', right: false, why: 'Nobody may ask for passwords. Statements come through an account aggregator with a consent that names purpose and time, or from the applicant.' },
  { say: 'With an account aggregator we get the statements quickly, but only for the purpose to which the applicant has agreed.', right: true, why: 'The aggregator carries the data after a consent and keeps nothing. The receiver is bound to the purpose.' },
];
const TERMS: Claim[] = [
  { say: 'On the first screen we write “only 2% a month”. The yearly rate stands in the contract, which comes by post.', right: false, why: 'The key fact statement with the annual percentage rate and all fees must be there before the borrower agrees.' },
  { say: 'Who gives the loan back on the next day has to pay the interest of the whole term.', right: false, why: 'There is a cooling-off period of at least one day. In it, the borrower returns the loan and pays only for the days used, and perhaps a small fee named before.' },
  { say: 'If we show offers of four lenders, we show all that match, and sort them by the yearly rate as announced on our site.', right: true, why: 'All matching offers must be shown without tricks, and the way of sorting must be public.' },
  { say: 'If a borrower complains, the bank can say that only we are answerable.', right: false, why: 'A bank can hand over a task but not its duty. It has to name an officer for complaints, and so has the app firm.' },
];
const PEERS: Claim[] = [
  { say: 'Later we let private persons lend through our app and guarantee them 12% a year.', right: false, why: 'Such a platform needs its own registration with the Reserve Bank and may promise neither a return nor the money itself.' },
  { say: 'If we ever open a platform for lending between persons, one lender may give the same borrower ₹ 50,000 at most.', right: true, why: 'This is the limit for one pair over all platforms. The longest time is 36 months.' },
  { say: 'We will also offer a wallet and pay 6% on the balance, to win customers.', right: false, why: 'A wallet needs an authorisation by the Reserve Bank, and no interest may be paid on its balance.' },
  { say: 'As our app shows the balance of the customer’s UPI account, the money lies with us.', right: false, why: 'UPI moves money between bank accounts. The app only gives the order, so nothing lies with the app firm.' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Part[] = [
  {
    ask: '(b) Why does a bank work with such a firm at all, instead of fighting it? What does each side bring, and which danger does the bank take on? (3 marks)',
    title: '(b) Bank and app firm',
    points: ['**The firm brings** speed, a simple app, and new ways to judge people without papers. It could not lend cheaply, as it has neither deposits nor a licence.', '**The bank brings** cheap money, customers, trust and knowledge of the rules. Its own programs are often old and slow to change.', '**The danger:** the bank answers for all that the firm does wrong. It may also lose touch with its customers, and depends on the systems of another.'],
    guide: ['What the app firm brings', 'What the bank brings', 'Duty stays with the bank, and it depends on another'],
  },
  {
    ask: '(b) The founder says: “We bring credit to people whom no bank serves.” When is this true, and when is it not? Give three points. (3 marks)',
    title: '(b) Inclusion',
    points: ['**It is true where data replaces papers.** A seller whose sales come in digitally can show an income without payslip or land.', '**It is not true for those outside the data.** Without phone, network or digital knowledge, people leave no trace and are refused again.', '**It is not true if the loan does harm.** Very dear short loans, taken one after the other, lead into debt. The yearly rate and the power to repay decide.'],
    guide: ['Data in place of papers and security', 'People without phone, network or knowledge', 'Dear loans and too much debt'],
  },
  {
    ask: '(b) The firm has 40 employees and none for security. Name three cyber or system risks and one step against each. (3 marks)',
    title: '(b) Risks of the systems',
    points: ['**Theft of data.** Papers and statements of borrowers are worth money to thieves. Collect only what is needed, encrypt it, and give each employee only the access that the task asks for.', '**Phishing in the name of the firm.** Swindlers copy the app and ask for passwords. Use two factors for each payment, warn customers, and watch for false apps.', '**Failure of a supplier.** If the cloud provider stops, the firm stands still. Keep copies elsewhere, and test once a year how fast work can go on.'],
    guide: ['Theft of data, with a fitting step', 'Phishing or false apps, with a fitting step', 'Failure of systems or suppliers, with a fitting step'],
  },
];
const FIRMS = ['Sahaj Udhaar', 'Tezi Credit', 'Neev Loans', 'Saathi Paisa', 'Kadam Finance Apps'] as const;

function build(rng: Rng): DeskSheet {
  const firm = rng.pick(FIRMS);
  const claims = rng.shuffle([rng.pick(MONEY), rng.pick(DATA), rng.pick(TERMS), rng.pick(PEERS)]);
  const second = rng.pick(SECOND);
  return {
    prompt: { text: `${firm} has written an app for small loans. A bank gives the loans, and the app finds the borrowers and prepares the decision. The founder tells the cost accountant of the bank:\n${claims.map((c) => `- ${c.say}`).join('\n')}\n\n(a) Judge each sentence and give the reason. (4 marks)\n${second.ask}` },
    conventions: ['Go by the rules in force in December 2026. What is not mentioned is in order.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four sentences**', ...claims.map((c, i) => `${i + 1}. **${c.right ? 'In order' : 'Not in order'}.** ${c.why}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...claims.map((c, i) => step(1, `Part (a), sentence ${i + 1}: ${c.right ? 'in order' : 'not in order'}, with the rule behind it`)), ...second.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Follow the money first: from whose account to whose account?',
      'Consent does not open everything. Contacts and call lists stay closed.',
      'Lending by a bank through an app and lending between persons have different rules.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const all = [MONEY, DATA, TERMS, PEERS];
  const asked = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const fits = asked.every((t, i) => { const c = all.flat().find((x) => x.say === t); return c !== undefined && (points[i] ?? '').startsWith(`${i + 1}. **${c.right ? 'In order' : 'Not in order'}.**`) && (points[i] ?? '').endsWith(c.why); });
  return fits && asked.length === 4 && points.length === 7 && s.guide.length === 7 && s.checkpoints.length === 0 && all.every((g) => g.filter((c) => asked.includes(c.say)).length === 1);
}

export const lenderUnit = unitsFor('R21')(2, 'Case: the plan of a lending app', 'Flow of money, data, terms and lending between persons judged by the rules, then cooperation with a bank, inclusion or cyber risks', { build, verify });
