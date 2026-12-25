/** R22.d2: a case without sums. Four sentences on crypto assets in India are judged by tax law, the law against money laundering and the law of money; then ways of a State, stablecoins, or the reports of service providers. */
import type { Rng } from '@/generators/rng';
import type { DeskSheet } from '../types';
import { step, unitsFor } from './kit';

interface Claim { say: string; right: boolean; why: string }
const MONEY: Claim[] = [
  { say: 'As the State taxes crypto coins, shops have to accept them.', right: false, why: 'Tax is no recognition as money. Crypto coins are not legal tender, so nobody has to accept them.' },
  { say: 'The digital rupee is legal tender, while a stablecoin in rupees sold by a firm would not be.', right: true, why: 'The Reserve Bank issues and owes the digital rupee. A stablecoin is only the promise of a private firm.' },
  { say: 'Holding crypto coins is a crime in India since 2018.', right: false, why: 'No law forbids it. A circular of 2018 only barred banks from serving dealers, and the Supreme Court set it aside in 2020.' },
  { say: 'India has no general law so far that licenses crypto exchanges and protects their customers.', right: true, why: 'There are rules on tax and against money laundering, but no Act for the business itself.' },
];
const TAX: Claim[] = [
  { say: 'My loss on one coin lowers the tax on my gain from another.', right: false, why: 'No loss may be set off against income from virtual digital assets, not even a loss on another coin.' },
  { say: 'I exchanged one coin for another and got no rupees, so there is nothing to tax yet.', right: false, why: 'Giving up the first coin is a transfer. Its worth on that day less its cost is taxed.' },
  { say: 'The buyer kept back 1% of the price. I can set this off against my final tax.', right: true, why: 'The tax deducted at source is an advance on the final tax. If less is due, the rest comes back.' },
  { say: 'I may deduct the price of my mining computers from the gain.', right: false, why: 'Only the cost of acquisition of the asset is deducted. The Government told Parliament in 2022 that equipment for mining is no part of it.' },
];
const CRIME: Claim[] = [
  { say: 'Our exchange is registered with the Financial Intelligence Unit, so the State makes good any loss of our customers.', right: false, why: 'The registration serves the fight against money laundering. It is no guarantee and no approval of the business.' },
  { say: 'We have our seat abroad, so the Indian rules against money laundering do not touch us, although our users live in India.', right: false, why: 'The duty hangs on the service in India and not on an office. Foreign platforms have been given notices for this.' },
  { say: 'We must know our customers and report suspicious deals, as a bank does.', right: true, why: 'Since March 2023, firms that exchange, transfer or keep such assets for others have these duties.' },
  { say: 'A smart contract does all the work on our platform, so nobody here has any duties.', right: false, why: 'Those who control the service stay answerable. A program is only their tool.' },
];
const PRODUCT: Claim[] = [
  { say: 'A token on a building makes me an owner of the building, whatever the contract says.', right: false, why: 'A token is worth the right that law and contract give. This may be a part of the rent, or only a discount.' },
  { say: 'What stands on a blockchain is true, as it cannot be altered.', right: false, why: 'A blockchain keeps entries as they were made. A false entry stays false.' },
  { say: 'If I lose my private key, no office can give my coins back to me.', right: true, why: 'Only the key moves the coins, and there is no keeper who could replace it.' },
  { say: 'A stablecoin that is steered only by an algorithm is the safest kind, as programs do not panic.', right: false, why: 'Without a reserve it rests on trust alone. When holders run, nothing can be sold to pay them.' },
];
interface Part { ask: string; title: string; points: string[]; guide: string[] }
const SECOND: Part[] = [
  {
    ask: '(b) A State can forbid crypto assets, regulate them, or only tax and watch them. Give one reason for and one against each way, and name one place or law as an example where you can. (3 marks)',
    title: '(b) Three ways of a State',
    points: ['**Forbid.** For: money and savers are shielded. Against: users move to platforms abroad, where nobody can watch them. China has chosen this way.', '**Regulate.** For: keepers, reserves and advertisements get rules. Against: a licence may look like approval, and supervision is costly. The European Union has one law for all its members.', '**Tax and watch.** For: income and suspicious deals become visible without an approval. Against: customers stay unprotected if a keeper fails. This is where India stands so far.'],
    guide: ['Ban: shield against flight abroad', 'Regulation: rules for keepers against the look of approval', 'Tax and reports: insight without protection'],
  },
  {
    ask: '(b) Dollar stablecoins are spreading in world trade. Give three reasons why the Reserve Bank of India looks at them with care. (3 marks)',
    title: '(b) Stablecoins and the rupee',
    points: ['**Money leaves unseen.** Payments in stablecoins can pass the rules on foreign exchange.', '**The rupee loses ground.** If people save and pay in private dollars, interest and money are steered less well from India.', '**Runs.** If the reserve is weak, all holders ask for their money on one day, and sales of the reserve can shake other markets. The Reserve Bank therefore prefers a digital rupee.'],
    guide: ['Rules on foreign exchange are passed by', 'Less use of the rupee and less control', 'Danger of a run on the reserve'],
  },
  {
    ask: '(b) Service providers have to report deals in crypto assets to the tax office, and States exchange such reports. Explain in three points why, and what this means for users. (3 marks)',
    title: '(b) Reports on crypto deals',
    points: ['**Coins cross borders without a bank.** The tax office would otherwise see nothing of deals on platforms abroad.', '**A common standard.** Service providers find out where their users are resident for tax and report their deals once a year. The States pass the reports on to each other.', '**For users:** gains on a foreign platform have to be declared at home like others. The figures of the return can be compared with the reports.'],
    guide: ['No bank in between, so no view for the tax office', 'Yearly reports by a common standard of many States', 'Users must declare foreign deals'],
  },
];
const NAMES = ['Harish', 'Meenal', 'Rukhsana', 'Benny', 'Tsering', 'Kamala'] as const;

function build(rng: Rng): DeskSheet {
  const who = rng.pick(NAMES);
  const claims = rng.shuffle([rng.pick(MONEY), rng.pick(TAX), rng.pick(CRIME), rng.pick(PRODUCT)]);
  const second = rng.pick(SECOND);
  return {
    prompt: { text: `${who}, a cost accountant, listens to a public debate on crypto assets. Traders, platforms and visitors say:\n${claims.map((c) => `- “${c.say}”`).join('\n')}\n\n(a) Judge each sentence and give the reason. (4 marks)\n${second.ask}` },
    conventions: ['Go by the rules in force in December 2026.'],
    checkpoints: [],
    answer: [
      { text: ['**(a) Four sentences**', ...claims.map((c, i) => `${i + 1}. **${c.right ? 'Right' : 'Wrong'}.** ${c.why}`)].join('\n') },
      { text: [`**${second.title}**`, ...second.points.map((p, i) => `${i + 1}. ${p}`)].join('\n') },
    ],
    guide: [...claims.map((c, i) => step(1, `Part (a), sentence ${i + 1}: ${c.right ? 'right' : 'wrong'}, with the rule behind it`)), ...second.guide.map((g) => step(1, `Part (b): ${g}`))],
    watch: [
      'Keep four things apart: legal tender, allowed, taxed, protected.',
      'A plan or a report of a committee is not law. Name only rules in force.',
      'Explain the rules. A written answer is no place to advise for or against buying.',
    ],
  };
}

function verify(s: DeskSheet): boolean {
  const all = [MONEY, TAX, CRIME, PRODUCT];
  const asked = s.prompt.text.split('\n').filter((l) => l.startsWith('- ')).map((l) => l.slice(3, -1));
  const points = s.answer.flatMap((p) => p.text.split('\n')).filter((l) => /^\d\. /.test(l));
  const fits = asked.every((t, i) => { const c = all.flat().find((x) => x.say === t); return c !== undefined && (points[i] ?? '').startsWith(`${i + 1}. **${c.right ? 'Right' : 'Wrong'}.**`) && (points[i] ?? '').endsWith(c.why); });
  return fits && asked.length === 4 && points.length === 7 && s.guide.length === 7 && s.checkpoints.length === 0 && all.every((g) => g.filter((c) => asked.includes(c.say)).length === 1);
}

export const lawUnit = unitsFor('R22')(2, 'Case: a debate on crypto assets', 'Four sentences judged by the law on money, tax and money laundering, then three ways of a State, stablecoins and the rupee, or reports on crypto deals', { build, verify });
