/** S02.d2: the four layers of culture in a case; then culture and strategy, steps to ethical conduct, or law and ethics. */
import { sceneUnit, type Part } from './S01.kit';

interface House {
  name: string;
  opening: string;
  value: string;
  belief: string;
  behaviour: string;
  core: string;
  /** What the culture makes the managers do, the new strategy it stands against, and what it could be good for. */
  captive: string;
  plan: string;
  asset: string;
  /** A legal but doubtful practice, why it is legal, whom it hurts, and what right conduct would be. */
  practice: string;
  hurt: string;
  right: string;
  /** What a leader could do, and a reward or sanction. */
  lead: string;
  reward: string;
}

const HOUSES: House[] = [
  {
    name: 'Bharani Bank', opening: 'The handbook of Bharani Bank begins with “Safety first”. In meetings one hears “Small traders do not repay”. Every loan passes five desks. When a trainee asked why no loan is ever granted by phone, all were puzzled: nobody had ever thought of it. The bank now wants to lend to small traders by phone. It also charges a fee for unused accounts, which it mentions, as the law asks, on page nine of the contract.',
    value: '“Safety first” in the handbook', belief: 'small traders do not repay, as one hears in meetings', behaviour: 'every loan passes five desks', core: 'a loan is something that is granted at a desk, and nobody has ever thought otherwise',
    captive: 'the bank would answer every new risk with yet another desk', plan: 'lending to small traders by phone', asset: 'care in checking, which protects savers',
    practice: 'the fee for unused accounts is mentioned only on page nine', hurt: 'old savers who do not read so far lose money', right: 'tell each saver plainly about the fee before the account is opened',
    lead: 'the head of the bank refunds fees that savers could not have known of, and tells the staff why', reward: 'no promotion for a branch head who hides fees',
  },
  {
    name: 'Rohini Watches', opening: 'Rohini Watches has “Respect for the craft” in its charter. Its masters say “A watch with a battery is no watch”. Each new master receives a set of tools in a small ceremony. No one can explain why sales figures are never discussed; the question seems odd to them. The firm now wants to sell simple battery watches to schools. Its boxes say “made by hand”, which the law allows although only the strap is.',
    value: '“Respect for the craft” in the charter', belief: 'a watch with a battery is no watch, as the masters say', behaviour: 'each new master receives tools in a ceremony', core: 'sales figures are not a matter to speak about, though nobody can say why',
    captive: 'the firm would answer cheap rivals with even finer wheels', plan: 'selling simple battery watches to schools', asset: 'skill and pride, which no rival can buy',
    practice: 'the boxes say “made by hand” although only the strap is', hurt: 'buyers pay for work that was not done', right: 'print “strap sewn by hand” on the box',
    lead: 'the owner takes the old boxes off the market, though it costs money, and explains it at the works meeting', reward: 'praise and a bonus for sellers who describe the watch correctly',
  },
  {
    name: 'Lotus Clinics', opening: 'Lotus Clinics promises in its mission paper “Dignity for every patient”. Doctors often say “Managers do not understand medicine”. Patients wait on benches while doctors use a separate door. That a doctor’s time counts for more than a patient’s was noticed only by a visitor; the staff were surprised. The clinics now want to promise treatment within 20 minutes. They also recommend their own laboratory without saying that others are cheaper, which no law forbids.',
    value: '“Dignity for every patient” in the mission paper', belief: 'managers do not understand medicine, as doctors say', behaviour: 'patients wait on benches while doctors use a separate door', core: 'a doctor’s time counts for more than a patient’s, which only a visitor noticed',
    captive: 'the clinics would buy more benches instead of changing the timetable of doctors', plan: 'the promise of treatment within 20 minutes', asset: 'the high standing of medical skill, which patients trust',
    practice: 'the clinics recommend their own laboratory and do not say that others are cheaper', hurt: 'poor patients pay more than they need to', right: 'tell patients that they may choose, and show the prices',
    lead: 'the chief doctor gives up the separate door and speaks openly of past mistakes at the top', reward: 'promotion that depends on fair advice as well as on skill',
  },
  {
    name: 'Meghna Tea', opening: 'Meghna Tea lists “Fairness to growers” among its principles. Its buyers say “Growers always hide the bad leaves”. Growers must stand while buyers sit. That a grower might be asked for advice has never crossed anyone’s mind. The firm now wants to develop new teas together with its growers. It pays growers after 90 days, which the contract allows, while it is paid itself after ten.',
    value: '“Fairness to growers” among the principles', belief: 'growers always hide the bad leaves, as the buyers say', behaviour: 'growers must stand while buyers sit', core: 'growers deliver leaves and not ideas, and it has never crossed anyone’s mind to ask them',
    captive: 'the firm would answer poor leaves with stricter checks instead of asking the growers', plan: 'developing new teas together with the growers', asset: 'sharp eyes for quality, which keep the tea good',
    practice: 'growers are paid after 90 days while the firm is paid after ten', hurt: 'small growers must borrow at high rates in the meantime', right: 'pay growers within a few days of being paid',
    lead: 'the head of buying sits down with growers at one table and pays the first bill on the spot', reward: 'a bonus for buyers whose growers stay, and none for those who press them',
  },
  {
    name: 'Triveni Steel', opening: 'Triveni Steel has “Safety is everyone’s duty” printed on each pay slip. Foremen say “Real workers do not need gloves”. A bell rings for each record in output, but not for a month without accidents. Asked why accidents are not mentioned at meetings, everyone looked at the floor; they had never noticed. The firm now wants to win customers who demand safe works. Its dust stays just within the legal limit, yet neighbours cough.',
    value: '“Safety is everyone’s duty” on the pay slip', belief: 'real workers do not need gloves, as foremen say', behaviour: 'a bell rings for output records but not for a month without accidents', core: 'accidents are a part of the work and not worth a word, which nobody had noticed',
    captive: 'the firm would answer a lost order with more output instead of safer work', plan: 'winning customers who demand safe works', asset: 'pride in hard work, which keeps the furnaces going',
    practice: 'the dust stays just within the legal limit', hurt: 'neighbours cough, and their children too', right: 'fit filters that go beyond what the law asks',
    lead: 'the works manager wears gloves on every round and asks about accidents first', reward: 'a prize for a month without accidents, and a warning for foremen who mock gloves',
  },
  {
    name: 'Narmada News', opening: 'Narmada News has “Truth without fear” above its door. Editors say “Readers on the phone do not really read”. At four each day all meet around the large table with the next front page. That news belongs on paper goes without saying; a young reporter who doubted it met with silence. The paper now wants to earn half of its income online. It prints paid praise of a builder with the word “advertisement” in tiny letters, as the law requires.',
    value: '“Truth without fear” above the door', belief: 'readers on the phone do not really read, as editors say', behaviour: 'all meet at four around the table with the next front page', core: 'news belongs on paper, which goes without saying',
    captive: 'the editors would answer falling sales with a finer front page', plan: 'earning half of the income online', asset: 'care for the truth, which readers trust',
    practice: 'paid praise of a builder is marked as an advertisement only in tiny letters', hurt: 'readers take it for the honest view of the paper', right: 'set paid texts apart so that everyone sees it at once',
    lead: 'the chief editor turns down a well-paid text that would mislead, and tells the staff', reward: 'recognition for reporters who refuse gifts, and consequences for those who accept them',
  },
];

const layers = (h: House): Part => ({
  ask: `(a) Describe the four layers of organisational culture and find each of them at ${h.name}. (4 marks)`,
  title: '(a) Four layers of culture',
  points: [
    `**Values.** These are general principles of conduct, often in writing. Here it is ${h.value}.`,
    `**Beliefs.** These are more definite views, which come out when people talk about matters of the firm. Here the view is that ${h.belief}.`,
    `**Behaviours.** These are the routines and symbols that can be seen from day to day. Here ${h.behaviour}.`,
    `**Taken-for-granted assumptions.** They are the core of the culture, also called its paradigm. People find it hard to name or explain them. Here the assumption is that ${h.core}.`,
  ],
  guide: ['Values: written principles, with the case', 'Beliefs: views on definite matters, with the case', 'Behaviours: visible routines and symbols, with the case', 'Assumptions or paradigm: unnoticed core, with the case'],
});

const steer = (h: House): Part => ({
  ask: `(b) Explain in three points how culture can help or hinder the new strategy of ${h.name}, and where the management should begin. (3 marks)`,
  title: '(b) Culture and the new strategy',
  points: [
    `**Culture can hold a firm captive.** Under pressure, managers seek answers within what they know. Here ${h.captive}. The new strategy, ${h.plan}, lies outside these bounds and will meet resistance.`,
    `**Culture can also be a strength.** What has grown over years is hard to copy. Here it is ${h.asset}. The new strategy should build on it.`,
    '**Begin by making it visible.** What is taken for granted cannot be managed as long as nobody names it. The management should watch what people do, talk about it openly, and then change routines, symbols and rewards.',
  ],
  guide: ['Culture as a bound: old answers, resistance to the plan', 'Culture as a strength that rivals cannot copy', 'First step: make assumptions visible, then change routines and rewards'],
});

const steps = (h: House): Part => ({
  ask: `(b) Name three steps by which ${h.name} can foster ethical conduct, with an example of each. (3 marks)`,
  title: '(b) Steps to ethical conduct',
  points: [
    `**State the values.** A code of ethics says in writing what the firm holds to be right. It should be definite, for example: ${h.right}.`,
    `**Leaders live by them.** Staff take the conduct of their leaders as the true rule. An example: ${h.lead}.`,
    `**Reward and sanction.** Pay, promotion and penalties must support the values, or else wrong conduct pays. An example: ${h.reward}.`,
  ],
  guide: ['Code of ethics or stated values, with an example', 'Leaders act on the values, with an example', 'Rewards and sanctions that fit, with an example'],
});

const law = (h: House): Part => ({
  ask: `(b) The last sentence of the case describes a practice that is legal. Is it ethical as well? Discuss in three points. (3 marks)`,
  title: '(b) Legal, but is it right?',
  points: [
    `**Law and ethics are not the same.** The law sets the least that must be done. Ethics ask what society holds to be fair and honest. Here ${h.practice}, and this breaks no law.`,
    `**Who is hurt?** Conduct is doubtful if others suffer from it or are misled. Here ${h.hurt}. So the practice is legal but not right.`,
    `**What to do.** Right conduct would be to ${h.right}. It costs something now, but it protects the trust on which the firm lives.`,
  ],
  guide: ['Law as the least, ethics as more, with the practice named', 'Effect on those concerned, and a clear judgement', 'Right conduct, and why it is in the interest of the firm'],
});

export const cultureUnit = sceneUnit<House>('S02', 2, {
  title: 'Culture and ethics of a firm',
  asks: 'Four layers of culture found in a case, then three points on culture and strategy, on steps to ethical conduct or on law and ethics',
  scenes: HOUSES,
  opening: (h) => h.opening,
  first: layers,
  seconds: [steer, steps, law],
  own: (h) => [h.value, h.belief, h.behaviour, h.core],
  watch: [
    'Values and beliefs are easily mixed up: a value is a general principle, a belief is a view on one definite matter.',
    'The core is what people do **not** say. If it stands in a handbook, it is not a taken-for-granted assumption.',
    'Give a judgement of your own where the question asks for one. A list of terms alone does not answer it.',
  ],
});
