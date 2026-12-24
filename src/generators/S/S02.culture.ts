/**
 * S02 templates, second half: points to watch when objectives are set (c5), the layers of culture (c6), culture and
 * strategy (c7), and ethics (c8).
 */
import { table } from '@/content/rich';
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { pickFirm } from '../C/costing.shared';
import { atTwoMarks, classifyTemplate, computedTextTemplate, err, fact, factTemplate, item, scene, sceneTemplate, statementsTemplate, type Fact, type Scene } from './S01.kit';

// ---------------------------------------------------------------- c5

type Issue = 'spec' | 'multi' | 'period' | 'verify' | 'real';
const issue = classifyTemplate<Issue>({
  id: 'S02.which-point-is-raised',
  conceptId: 'c5',
  difficulty: 'medium',
  cats: {
    spec: { label: 'Specificity: how detailed at each level', means: 'Specificity asks how broad or detailed an aim should be for each level of the firm.' },
    multi: { label: 'Multiplicity: how many and of what kind', means: 'Multiplicity asks how many objectives there should be, and in which areas.' },
    period: { label: 'Periodicity: for how long a time', means: 'Periodicity asks for which periods aims are set and how these fit together.' },
    verify: { label: 'Verifiability: how to see it was met', means: 'Verifiability asks how one will know whether an objective has been met.' },
    real: { label: 'Reality: official against operative', means: 'Reality asks whether the firm truly pursues the aim that it professes.' },
  },
  ask: 'Which point to watch in setting objectives does this remark raise?',
  hints: ['Level of detail, number, time span, proof, or honesty: which of them is meant?'],
  items: [
    item('“The board says ‘grow in the south’. The branch in Madurai needs to know how many shops that means for it.”', 'spec', 'verify', 'A broad aim of the top must become a detailed one lower down.'),
    item('“For the group, ‘be a safe employer’ will do. For the furnace team we must write ‘helmets on at all times’.”', 'spec', 'multi', 'The same aim is stated more broadly or in more detail, depending on the level.'),
    item('“At the head office the aim is one line. At each machine it has to be a target for the shift.”', 'spec', 'period', 'It is about the detail that each level needs.'),
    item('“We have 46 objectives. Nobody can keep them all in mind.”', 'multi', 'spec', 'It is about the number of objectives.'),
    item('“All our objectives are about sales. We have none for staff, quality or cash.”', 'multi', 'real', 'It is about the kinds of objectives and the areas that they cover.'),
    item('“With only one objective, profit, we neglect everything else. We need some more.”', 'multi', 'spec', 'Too few objectives are as harmful as too many.'),
    item('“Our aim for this quarter eats up what we need for our aim of the next ten years.”', 'period', 'multi', 'Short-term and long-term aims must fit together.'),
    item('“We have aims for each month, but none for the time after next year.”', 'period', 'multi', 'The long view is missing among the periods.'),
    item('“For the next six months we can plan in detail. For 2035 a general direction must do.”', 'period', 'verify', 'The length of the period decides how firm an aim can be.'),
    item('“How shall we tell in December whether our name among doctors has become better?”', 'verify', 'spec', 'It asks for a way to judge whether the aim has been met.'),
    item('“‘Good spirit in the team’ has no figure. Let us ask three outside experts to assess it.”', 'verify', 'multi', 'Where figures fail, the judgement of experts can serve as proof.'),
    item('“Two managers read the same results. One says that we have reached the aim, the other says that we have not.”', 'verify', 'real', 'There is no agreed way to see whether the aim was met.'),
    item('“Our brochure says that staff come first. For three years we have not spent a rupee on training.”', 'real', 'verify', 'The professed aim is not the one that is pursued.'),
    item('“In speeches we fight for clean rivers. In the budget there is nothing for the filter.”', 'real', 'period', 'The money shows what the firm truly aims at.'),
    item('“On paper our aim is service. But managers are promoted for one thing only: sales.”', 'real', 'multi', 'What is rewarded differs from what is professed.'),
  ],
});

const AIMS = ['Training of the staff', 'Clean air and water', 'Quality of the goods', 'New shops', 'Repair service', 'Advertising', 'New machines'] as const;
const COLUMNS = ['Running costs (₹ lakh)', 'Investment (₹ lakh)'] as const;
/** Where most of the money goes: the official aim gets little, two others lead one column each, and the largest sum lies elsewhere. */
const operative = computedTextTemplate({
  id: 'S02.aim-that-the-money-shows',
  conceptId: 'c5',
  difficulty: 'complex',
  build(rng) {
    const names = rng.shuffle(AIMS);
    const [top, run, inv, official] = names.slice(0, 4) as [string, string, string, string];
    const high = rng.step(60, 90, 5);
    const rows: Record<string, [number, number]> = {
      [top]: [high - rng.step(10, 15, 5), high - rng.step(10, 15, 5)],
      [run]: [high, rng.step(5, 20, 5)],
      [inv]: [rng.step(5, 20, 5), high + rng.step(0, 10, 5)],
      [official]: [rng.step(5, 15, 5), rng.step(5, 15, 5)],
    };
    const total = (n: string) => (rows[n] as [number, number])[0] + (rows[n] as [number, number])[1];
    if (total(top) < 1.2 * Math.max(total(run), total(inv))) return null;
    const order = rng.shuffle([top, run, inv, official]);
    const firm = pickFirm(rng);
    return {
      text: `In speeches and reports, ${firm} names “${official.toLowerCase()}” as its first aim. The table shows its spending of the year on four aims. Judged by its spending in total, which aim is the main **operative** objective?`,
      tables: [table(['Aim', ...COLUMNS], order.map((n) => [n, ...(rows[n] as [number, number]).map(String)]))],
      conventions: ['The operative objective is the one that a firm truly pursues. Take the largest total outlay as its sign.'],
      hints: ['The official objective is what a firm professes.', 'Add both columns for each aim.'],
      working: order.map((n) => ({ title: n, text: `${(rows[n] as [number, number]).join(' + ')} = ₹ ${total(n)} lakh` })),
      explanation: `${top}, with ₹ ${total(top)} lakh. The official aim gets only ₹ ${total(official)} lakh.`,
      correct: top,
      errors: [
        err(official, 'Took the professed aim for the pursued one.', 'It is the official objective. It gets the least money.', true),
        err(run, 'Looked at the running costs alone.', 'It leads in the first column, but its total is smaller.'),
        err(inv, 'Looked at the investment alone.', 'It leads in the second column, but its total is smaller.'),
      ],
    };
  },
  check(q: McqQuestion) {
    const rows = (q.prompt.tables?.[0]?.rows ?? []).map(([name = '', a, b]) => ({ name, sum: Number(a) + Number(b) }));
    const best = Math.max(...rows.map((r) => r.sum));
    const tops = rows.filter((r) => r.sum === best);
    return tops.length === 1 ? (tops[0]?.name ?? '') : '';
  },
});

// ---------------------------------------------------------------- c6

type Layer = 'values' | 'beliefs' | 'behaviour' | 'core';
const layer = classifyTemplate<Layer>({
  id: 'S02.which-layer-of-culture',
  conceptId: 'c6',
  difficulty: 'easy',
  cats: {
    values: { label: 'Values', means: 'Values are general principles of conduct, often written down with the mission.' },
    beliefs: { label: 'Beliefs', means: 'Beliefs are views on definite matters, heard when people talk about the questions of the firm.' },
    behaviour: { label: 'Behaviours', means: 'Behaviours are what can be seen day by day: routines, structure, symbols.' },
    core: { label: 'Taken-for-granted assumptions', means: 'Assumptions are so natural to the people of the firm that they hardly notice or name them.' },
  },
  ask: 'Culture is often pictured in four layers. To which layer does this belong?',
  hints: ['A written principle, a view on a definite matter, something to be seen, or something that nobody even notices?'],
  items: [
    item('The staff handbook of a bank opens with the principle “Honesty before profit”.', 'values', 'beliefs', 'It is a general principle in writing.'),
    item('A printed card for all employees names respect, care and thrift as the guides of conduct.', 'values', 'behaviour', 'The card states general principles.'),
    item('In its mission paper, a firm commits everyone to fairness towards suppliers.', 'values', 'core', 'It is a stated principle for the whole firm.'),
    item('A school group writes into its charter that every child has equal worth.', 'values', 'beliefs', 'It is a principle that stands above single questions.'),
    item('In meetings on suppliers, one often hears: “We should not trade with firms from abroad.”', 'beliefs', 'values', 'It is a view on a definite matter that comes out in talk.'),
    item('The doctors of a hospital agree that no manager should judge their work.', 'beliefs', 'core', 'It is a shared and spoken view on one question.'),
    item('Asked about advertising, the managers of a pen maker say: “Good pens sell themselves.”', 'beliefs', 'behaviour', 'It is a view on one matter that people can express.'),
    item('When loans are discussed, the family that runs a mill always holds that debt is dangerous.', 'beliefs', 'core', 'The view is spoken openly and concerns one matter.'),
    item('Every morning at nine, the whole workshop meets for ten minutes standing up.', 'behaviour', 'values', 'It is a routine that any visitor can see.'),
    item('The directors have a separate lift and a separate dining room.', 'behaviour', 'core', 'It is a visible symbol of rank.'),
    item('In this office, all people call each other by first name, and all doors stand open.', 'behaviour', 'values', 'A visitor would notice it within minutes.'),
    item('Each sale of more than ₹ 10 lakh is greeted with a bell in the hall.', 'behaviour', 'beliefs', 'It is a visible custom.'),
    item('Nobody at a newspaper could explain why news must appear on paper. It never crosses their minds that it might not.', 'core', 'beliefs', 'The point is so natural to them that it is never put into words.'),
    item('Only an outsider noticed that everyone in the firm treats engineers as the ones who really count. The staff had never been aware of it.', 'core', 'behaviour', 'It works without being noticed by those who share it.'),
    item('“That is simply how things are,” say the people of a railway workshop. They cannot say why, and find the question strange.', 'core', 'beliefs', 'What is hard to explain and never questioned is taken for granted.'),
    item('In a mission hospital, it has not occurred to anyone that a patient might be sent away. There is no rule on it.', 'core', 'values', 'It is neither written nor spoken. It goes without saying.'),
  ],
});

export const CULTURE: Fact[] = [
  fact('Culture consists of what the members of an organisation share and take for granted.', 'Culture consists of the rules that the directors have signed.', 'Rules can be written in a day. Shared habits of mind grow over years.'),
  fact('The deepest layer of culture is hard for its own members to describe.', 'The deepest layer of culture is the easiest for its own members to describe.', 'People seldom notice what seems natural to them.'),
  fact('Values are the layer that is most often found in writing.', 'Taken-for-granted assumptions are the layer that is most often found in writing.', 'Values stand in mission papers and handbooks, while assumptions stay unspoken.'),
  fact('Behaviours can be seen by outsiders as well as by members.', 'Behaviours can be seen only by the members of the organisation.', 'Routines, clothes, doors and ways of speaking show themselves to any visitor.'),
  fact('A person’s own beliefs may differ from those of the organisation.', 'A person’s own beliefs are always those of the organisation.', 'Culture is about what is shared. Where the two clash, a person can come under strain.'),
  fact('A culture can be a source of advantage that rivals find hard to copy.', 'A culture can be copied by rivals within a few weeks.', 'It has grown over years and cannot be bought like a machine.'),
  fact('A strong culture can hold a firm back when its surroundings change.', 'A strong culture makes any change of strategy easy.', 'People look for answers that fit what they know, even when these no longer work.'),
  fact('Culture influences strategy even when nobody mentions it.', 'Culture influences strategy only when the board puts it on the agenda.', 'Some choices never come up, as they seem unthinkable to those in charge.'),
  fact('To make a culture visible is a first step towards managing it.', 'To manage a culture, it is best not to speak of it.', 'What nobody has named cannot be weighed or changed.'),
  fact('Managers under pressure tend to look for solutions within the existing culture.', 'Managers under pressure tend to throw the existing culture overboard at once.', 'They begin with what they understand and have coped with before.'),
  fact('Values should be stated clearly enough to guide conduct.', 'Values should be stated as vaguely as possible so that they fit everything.', '“Serve the community” tells a clerk little. “Never sell a loan that a customer cannot repay” does.'),
  fact('To know a culture, watch what people do as well as what they say.', 'To know a culture, it is enough to read its mission paper.', 'The paper shows the values that the firm professes. Conduct shows those that it lives by.'),
];
const culture = factTemplate({ id: 'S02.true-of-culture', conceptId: 'c6', difficulty: 'medium', about: 'the culture of an organisation', facts: CULTURE, hints: ['Think of an iceberg: a part shows, and most of it lies below.'] });
const cultureStatements = statementsTemplate({ id: 'S02.statements-on-culture', conceptId: 'c7', difficulty: 'complex', about: 'culture and strategy', facts: CULTURE, hints: ['Which part of a culture can be seen, and which steers people unnoticed?'] });

// ---------------------------------------------------------------- c7

export const DRIVES: Scene[] = [
  scene('For sixty years a watch firm has been proud of fine wheels and springs. When quartz watches appear, its managers answer with even finer springs. How does the scene show the influence of culture?',
    'They sought an answer in what they knew and valued', 'Under pressure, people first turn to solutions that fit their culture, even where the market has moved on.',
    ['They had compared all ways out and chosen the best one', 'Assumed a cool calculation.', 'Quartz was not even weighed. The answer came from habit.'],
    ['They followed the wishes of buyers, who wanted springs', 'Overlooked the market.', 'Buyers were turning to quartz.'],
    ['They lacked a mission, so they could not decide at all', 'Looked for a missing paper.', 'They did decide, and quickly, in the old direction.']),
  scene('A new head of a mill wants bold ideas from the staff. For forty years, those who spoke up were sent home. The head puts up a box for ideas. After three months it is empty. What is the best explanation?',
    'People still act on what they learnt long ago', 'A box does not undo forty years of experience. Trust has to be shown by deeds first.',
    ['The staff have no ideas, as they lack schooling', 'Looked down on the staff.', 'The scene gives another reason: speaking up used to be punished.'],
    ['The box should have been placed nearer to the gate', 'Looked at a detail.', 'The place of the box does not touch the fear behind it.'],
    ['Culture has no influence once a new head arrives', 'Took a new head for a new culture.', 'The empty box shows that the old culture is alive.']),
  scene('Two banks merge. In one, every loan passes four signatures. In the other, young officers decide alone. A year later, both sides call each other “hopeless”. What did the plan for the merger overlook?',
    'That two ways of working had to be brought together', 'Accounts and buildings can be joined in a day. Habits and beliefs cannot.',
    ['That banks should never merge with other banks', 'Drew too wide a conclusion.', 'Such mergers can work if the cultures are dealt with.'],
    ['That four signatures are the correct way to lend', 'Took sides.', 'Either way may suit. The trouble is that nobody settled a common one.'],
    ['That young officers earn less than older ones do', 'Brought in pay.', 'The scene speaks of ways of working and of contempt.']),
  scene('The founder of a dairy ate lunch with the workers each day. The founder’s successor dines in a restaurant, but sends a memo: “We are one family.” What will the workers go by?',
    'By the empty seat, as conduct speaks louder', 'Symbols that people see every day form a culture more than papers do.',
    ['By the memo, as it is signed and in writing', 'Trusted paper.', 'A memo that conduct contradicts is not believed.'],
    ['By neither, as lunch has no bearing on work', 'Overlooked symbols.', 'The shared lunch stood for how the workers were seen.'],
    ['By both equally, as each comes from the top', 'Expected people to believe two opposites.', 'Where the two clash, people believe what they see.']),
  scene('A consultant asks the managers of a railway to describe their culture. They name punctuality and safety, both from the handbook. What should the consultant still look for?',
    'What nobody mentions, as it seems natural', 'The core of a culture lies in assumptions that its members do not notice.',
    ['Nothing more, as managers know their culture', 'Took the visible part for the whole.', 'They have named the written values, which are only one layer.'],
    ['A handbook with more pages on punctuality', 'Asked for more paper.', 'More text would again show only what is professed.'],
    ['The profit of the last ten years, by region', 'Changed the subject.', 'Profit does not tell how people think.']),
  scene('A family firm never speaks of selling abroad. No study was made, no reason was given. A trainee asks why. The room falls silent. What does this show?',
    'An assumption keeps a strategy from being considered', 'Some choices do not come up at all, because they lie outside what people can imagine.',
    ['A careful study has shown that exports do not pay', 'Assumed work that was not done.', 'The scene says that no study was made.'],
    ['A policy in writing forbids any sale abroad', 'Assumed a rule.', 'Nobody could name a rule or a reason.'],
    ['The trainee has broken the code of ethics', 'Took a question for an offence.', 'To ask is no breach. The silence comes from something else.']),
  scene('A furniture firm wants to change from cheap to fine goods. New machines and a new logo are bought. The foremen still praise only speed. What is likely to happen?',
    'Speed will go on ruling, as old habits steer the work', 'Machines and signs change quickly. What foremen praise shapes the daily work.',
    ['Fine goods will come by themselves, thanks to the machines', 'Trusted in equipment.', 'A good machine can be driven too fast as well.'],
    ['The logo will change how the foremen think', 'Trusted in a sign.', 'A sign means little if conduct does not change.'],
    ['Nothing has to be done, as culture is not a matter of work', 'Cut culture off from work.', 'The praise of the foremen is culture at work.']),
  scene('An airline’s crews help each other without being asked, and turn planes round faster than anyone else. A rival buys the same planes and copies the timetable, but stays slower. Why?',
    'The rival cannot buy habits grown over years', 'Culture can be a source of advantage, because it is hard to copy.',
    ['The rival has bought the wrong kind of planes', 'Overlooked the scene.', 'The planes are the same.'],
    ['The rival should have copied the timetable twice', 'Looked at the visible part.', 'The timetable was copied. The help among the crews was not.'],
    ['The first airline must be breaking some rules', 'Suspected without a reason.', 'Nothing in the scene points to that.']),
  scene('A chemical firm has a proud saying: “Our formulas never leave this house.” Its rivals now develop new products faster by working together. What should the directors do first?',
    'Name the old belief and ask whether it still helps', 'A culture can be managed only when it is made visible and examined.',
    ['Punish everyone who repeats the old saying', 'Fought the words.', 'Fear would drive the belief underground, not away.'],
    ['Repeat the saying more often, as it is a tradition', 'Took age for a reason.', 'The saying may be just what holds the firm back.'],
    ['Copy the formulas of the rivals in secret', 'Left the path of right conduct.', 'That is wrong, and it leaves the belief as it is.']),
  scene('In a hospital, doctors believe that managers must not question their use of time. A new strategy of short waiting needs shared timetables. What must the directors expect?',
    'That the belief will clash with the new strategy', 'A strategy outside the bounds of a culture meets resistance, so it must be prepared.',
    ['That beliefs change as soon as a strategy is signed', 'Took a signature for a change of mind.', 'Beliefs change slowly, through talk and experience.'],
    ['That the clash can be solved by a new building', 'Looked at walls.', 'The point is who decides on time, not where.'],
    ['That doctors have no beliefs, only skills', 'Overlooked the scene.', 'The belief is stated in the first sentence.']),
  scene('A tea firm rewards the manager who admits a mistake first, and the chair tells of own mistakes at each yearly meeting. Problems now come to light early. What have these steps done?',
    'They have made a value visible in daily conduct', 'A value takes root when leaders live by it and when it is rewarded.',
    ['They have weakened the firm, as mistakes are bad', 'Took openness for weakness.', 'The mistakes would have happened anyway. Now they are met early.'],
    ['They have replaced the mission of the firm', 'Mixed up two things.', 'The mission says what the firm does. This is about how people behave.'],
    ['They have only cost money and changed nothing', 'Overlooked the result.', 'Problems now come to light early.']),
  scene('Which sign tells you most reliably that a firm has truly turned from “sell at any price” to “advise honestly”?',
    'Sellers are praised for a sale that they advised against', 'Conduct and reward against the old habit show that the new one has taken root.',
    ['The word “honest” appears five times in the brochure', 'Counted words.', 'Professed values are the easiest thing to change.'],
    ['The sales hall has been painted in calm colours', 'Looked at the walls.', 'Paint does not alter what sellers do.'],
    ['Sales have gone up by a tenth since last year', 'Took success for proof.', 'Sales may rise for many reasons, even through the old ways.']),
];
const drives = sceneTemplate({ id: 'S02.how-culture-steers', conceptId: 'c7', difficulty: 'complex', scenes: DRIVES, hints: ['What do the people in the scene take for granted?'] });

// ---------------------------------------------------------------- c8

type Step = 'state' | 'live' | 'reward' | 'check';
const steps = classifyTemplate<Step>({
  id: 'S02.step-towards-ethical-conduct',
  conceptId: 'c8',
  difficulty: 'easy',
  cats: {
    state: { label: 'State the values in a code', means: 'Values are stated when the rules of right conduct are written down for all.' },
    live: { label: 'Leaders live by the values', means: 'Leaders live by the values when they speak of them and follow them in their own decisions.' },
    reward: { label: 'Reward and sanction conduct', means: 'Conduct is rewarded or sanctioned when pay, promotion or penalties depend on it.' },
    check: { label: 'Let outsiders check conduct', means: 'An outside check means that an independent firm looks whether the values are kept.' },
  },
  ask: 'Which step towards ethical conduct does this firm take?',
  hints: ['Written rules, example from the top, pay and penalties, or an outside look?'],
  items: [
    item('A seed firm writes down what its people may accept as a gift and what they must refuse.', 'state', 'reward', 'The rule is put in writing for all.'),
    item('A bank gives each new employee a paper that sets out its principles of fair lending.', 'state', 'live', 'The principles are laid down in a paper.'),
    item('After a year of talks, a builder adopts a formal statement of its duties towards workers and neighbours.', 'state', 'check', 'A formal statement of duties is a code of ethics.'),
    item('A trading house draws up a list of ways of selling that it will never use.', 'state', 'reward', 'The limits of conduct are stated in advance.'),
    item('The head of a drug maker stops a profitable medicine because tests raise doubts, and explains why to the staff.', 'live', 'state', 'The head acts on the values, though it costs money.'),
    item('At every meeting, the chair of a mine first asks about safety and only then about output.', 'live', 'check', 'The chair shows by example what counts.'),
    item('The owner of a hotel pays back a guest who had paid too much without noticing, and does so in front of the staff.', 'live', 'reward', 'The owner’s own conduct sets the example.'),
    item('A director turns down a cheap supplier that employs children, and says so openly in the staff meeting.', 'live', 'state', 'A key decision follows the values, and all can see it.'),
    item('A salesperson who misled an old customer loses the bonus and the chance of promotion.', 'reward', 'live', 'Wrong conduct has a consequence for pay and career.'),
    item('Promotion in a hospital now depends on honest reports of mistakes as well as on results.', 'reward', 'state', 'The way to the top depends on right conduct.'),
    item('A team that lost an order because it refused to pay a bribe receives a prize.', 'reward', 'live', 'Right conduct is rewarded, although it cost money.'),
    item('A manager who hid an accident is dismissed, although the output was excellent.', 'reward', 'check', 'The breach is punished in spite of good results.'),
    item('A garment firm invites an independent firm to inspect how its workshops treat the staff.', 'check', 'state', 'Somebody from outside looks whether values and conduct agree.'),
    item('Each year, auditors who have no other tie with a tea firm report on its dealings with small growers.', 'check', 'reward', 'The report comes from an independent source.'),
    item('A cosmetics maker lets an outside body test whether it keeps its promise on animal tests.', 'check', 'live', 'An outsider checks whether the promise is kept.'),
  ],
});

export const ETHICS: Fact[] = [
  fact('An act can be within the law and still be ethically doubtful.', 'An act that is within the law is always ethically right.', 'The law sets a lowest standard. Decency may ask for more.'),
  fact('Business ethics rest on what society holds to be right conduct in business.', 'Business ethics rest on what each firm finds useful for itself.', 'Fairness and honesty are not made up by one firm. They are shared norms.'),
  fact('Many ethical norms, such as honesty in trade, have found their way into laws.', 'Ethical norms and laws have nothing in common.', 'Rules against fraud, for example, put an old norm into law.'),
  fact('Some details of business ethics differ from country to country.', 'Business ethics are the same in every detail all over the world.', 'Fairness and honesty are valued widely, but customs on gifts, for example, differ.'),
  fact('Corporate governance is the system by which a company is directed and controlled.', 'Corporate governance is the daily control of machines and stocks.', 'It deals with directors, owners, checks and balances, not with the shop floor.'),
  fact('Good governance helps when managers might put their own interest before that of the owners.', 'Good governance is needed only where managers own the whole firm.', 'This is the agency problem. Monitoring and well-made incentives reduce it.'),
  fact('Governance rules work best together with a code of conduct and upright leaders.', 'Governance rules make a code of conduct and upright leaders needless.', 'Rules can be evaded. People of integrity do not look for the gap.'),
  fact('A code of ethics has little effect if leaders do not act on it.', 'A code of ethics has its full effect as soon as it is printed.', 'Staff watch what their leaders do and take it as the true rule.'),
  fact('Pay and promotion systems should not reward results won by wrong conduct.', 'Pay and promotion systems should look at results and not at how they were won.', 'If wrong conduct pays, others will follow the example.'),
  fact('Ethical values work like guard rails for a strategy.', 'Ethical values are an obstacle that a good strategy avoids.', 'They keep the firm on the road while it seeks its advantage.'),
  fact('Wrong conduct can destroy in days a good name that took years to build.', 'Wrong conduct cannot harm a firm that has a good name.', 'Buyers, staff and lenders lose their trust, and with it goes the advantage.'),
  fact('An independent check can show whether a firm keeps its own code.', 'Only the firm itself can judge whether it keeps its own code.', 'An outsider has less reason to look away.'),
];
const ethics = factTemplate({ id: 'S02.true-of-ethics', conceptId: 'c8', difficulty: 'medium', about: 'ethics and governance', facts: ETHICS, hints: ['The law is the least that is asked. What more is there?'] });

export const DILEMMAS: Scene[] = [
  scene('A lender’s contract states in small print, as the law asks, that the rate will triple after a year. Old customers do not notice it. The lender says: “All is legal, so all is well.” What is the best answer?',
    'Legal, but not fair, as customers cannot notice', 'Staying within the law is the least. Honest dealing would point out what matters to the customer.',
    ['Right, as the law decides what is ethical', 'Took law and ethics for the same.', 'An act can keep the law and still take advantage of people.'],
    ['Wrong, as raising a rate is always against the law', 'Made up a rule.', 'The scene says that the contract keeps the law.'],
    ['Right, as customers have a duty to be careful', 'Shifted the whole duty.', 'Care is wise, but it does not make it fair to count on others’ lack of it.']),
  scene('A sales team doubled its sales by telling customers that a cheap policy covered floods. It does not. The bonus is due today. What fits a culture of ethical conduct?',
    'No bonus, a word to customers, and a sanction', 'Rewards teach people what counts. A bonus here would teach everyone that lies pay.',
    ['The full bonus, as the sales target was reached', 'Looked at results only.', 'The way in which the sales were won counts as well.'],
    ['The full bonus, with a quiet word to the team', 'Punished in words and rewarded in money.', 'The money would speak louder than the word.'],
    ['Half the bonus, as half of it may be true', 'Split the difference.', 'A false statement is not made half right by paying half.']),
  scene('After a scandal, a firm prints a code of ethics and hands it out. Nothing else changes: the same sellers get the same prizes for the same tricks. What will most likely happen?',
    'Little, as rewards and leaders still show the old way', 'A code needs leaders who act on it, and rewards that fit it.',
    ['Much, as people do what is printed', 'Trusted in paper.', 'People do what is rewarded and what they see at the top.'],
    ['Much, as a scandal always changes a firm', 'Trusted in the shock.', 'A shock fades if everything goes on as before.'],
    ['Little, as codes of ethics are useless in any firm', 'Threw out the code with the rest.', 'A code helps if leaders and rewards support it.']),
  scene('The managers of a listed company award themselves large bonuses while the share price falls. No director asks a question. Which system has failed?',
    'Corporate governance, which should check power', 'Directors have to ask hard questions, so that managers act for the owners.',
    ['Environmental scanning, which looks for outside news', 'Looked outside.', 'The trouble lies inside, between owners, directors and managers.'],
    ['Quality control, which looks for faulty goods', 'Looked at products.', 'No product is at fault here.'],
    ['Market research, which asks what buyers want', 'Looked at buyers.', 'The bonus of managers is not a matter for buyers.']),
  scene('Firm R has a sound strategy and no scruples: it hides faults of its brakes. Firm S loses a year of profit because it calls back every faulty brake and says so openly. Which view fits best with long-term success?',
    'S, as trust is a part of its advantage', 'Buyers of brakes stay with a firm that they can trust. Hidden faults come to light sooner or later.',
    ['R, as it has kept its profit of this year', 'Looked at one year.', 'When the faults come to light, name and buyers are lost.'],
    ['R, as buyers never learn of such faults', 'Counted on silence.', 'Accidents tell the story in the end.'],
    ['S, as calling back goods always raises profit', 'Took a cost for a gain.', 'It costs money now. What it saves is trust.']),
  scene('A manager sends a small gift to an official abroad. “It is the custom there,” says the manager. The firm’s code forbids gifts to officials anywhere. What should count?',
    'The code, which holds for all who act for the firm', 'Customs differ, but the firm has settled its own rule for just such cases.',
    ['The custom, as ethics differ from place to place', 'Let the custom overrule the firm’s rule.', 'That some norms differ does not set aside a rule that the firm has given itself.'],
    ['The size, as small gifts are never a matter of ethics', 'Drew a line that the code does not draw.', 'The code speaks of all gifts to officials.'],
    ['The result, as the gift may bring an order', 'Judged by the gain.', 'A gain is the very reason why such gifts are doubtful.']),
  scene('A foreman reports that a new machine is unsafe. The works manager says: “Be quiet, the order is urgent.” The code of ethics promises that reports are welcome. What does the works manager’s reply do?',
    'It teaches the staff not to believe the code', 'What leaders do in urgent cases tells people which values are real.',
    ['It has no effect, as the code is still in force', 'Looked at the paper.', 'The paper has not changed, but trust in it has gone.'],
    ['It is right, as urgent orders come before any code', 'Put the order above safety.', 'A code that gives way when it matters is worth nothing.'],
    ['It strengthens the code, as it tests the foreman', 'Took pressure for a test.', 'The foreman did what the code asks and was silenced.']),
  scene('A company is proud of its ethical code. Who should check whether it is kept, if investors are to believe the result?',
    'An independent firm with no other tie to it', 'A judge without an own interest is the most credible.',
    ['The advertising agency that wrote the brochure', 'Chose someone who earns by praise.', 'The agency is paid to present the company well.'],
    ['The manager whose bonus depends on the result', 'Chose someone with an interest.', 'The manager gains if nothing bad is found.'],
    ['Nobody, as a check would show distrust', 'Took a check for an insult.', 'A check lets honest people show that they are honest.']),
  scene('A shoe firm can legally buy from a workshop abroad where people work seven days a week. Its own values say “no work without rest”. The directors ask whether this matters, as the law there allows it. What follows from the values?',
    'Not to buy there until the workers have rest', 'Values guide conduct beyond what the law asks.',
    ['To buy there, as the law there allows it', 'Stopped at the law.', 'The values of the firm ask for more than this law does.'],
    ['To buy there and leave the matter out of the report', 'Chose to hide it.', 'Hiding shows that the firm knows it to be wrong.'],
    ['To strike the sentence on rest from its values', 'Bent the values to the deal.', 'Values that change with each deal guide nobody.']),
  scene('A bank wants its people to speak up about wrong conduct. Which plan has the best chance?',
    'A clear rule, thanks from leaders, and no harm', 'All three supports work together: stated values, example and consequences.',
    ['A poster that says “Speak up!” in every room', 'Took a poster for a culture.', 'People first look at what happened to the last one who spoke.'],
    ['A fine for each person who has seen and not told', 'Relied on fear alone.', 'Fear makes people deny that they have seen anything.'],
    ['A prize for the department with the fewest reports', 'Rewarded silence.', 'It would pay people for not reporting.']),
  scene('A mine keeps every law on safety. Neighbours complain of dust that makes children cough. No law sets a limit for this dust. An engineer suggests water sprays for ₹ 6 lakh. What would business ethics say?',
    'The harm to others counts, even without a law', 'Law and ethics are not the same. Care for those who are affected is a shared norm.',
    ['Nothing, as ethics begin where a law exists', 'Tied ethics to law.', 'Ethics ask for right conduct also where the law is silent.'],
    ['Wait until a law sets a limit for the dust', 'Put off the duty.', 'The children cough now.'],
    ['Pay only if the sprays also raise the output', 'Judged by the gain alone.', 'The reason for the sprays is the harm, not the output.']),
  scene('Why do many firms put ethical values before the vision and the strategy, and not after them?',
    'They limit which ways to success are acceptable', 'Like guard rails, they keep the firm on course while it pursues its aims.',
    ['They replace the strategy in a well-run firm', 'Took limits for a direction.', 'Values do not say where to compete.'],
    ['They raise the profit of each single year', 'Promised too much.', 'Right conduct may cost money in a given year.'],
    ['They make a system of control needless', 'Trusted in good will alone.', 'Checks are still needed, as not everyone keeps the values.']),
];
const dilemmas = sceneTemplate({ id: 'S02.law-ethics-and-conduct', conceptId: 'c8', difficulty: 'complex', scenes: DILEMMAS, hints: ['Is it legal? Is it right? What will people learn from it?'] });

export const cultureTemplates: Template[] = atTwoMarks([issue, operative, layer, culture, cultureStatements, drives, steps, ethics, dilemmas]);
