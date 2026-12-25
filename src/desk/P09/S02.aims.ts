/** S02.d1: a firm rewords its vision and mission; then an objective, the money that shows the true aim, or what makes a vision work. */
import { OWN_FIGURES, sceneUnit, type Part } from './S01.kit';

interface Firm {
  name: string;
  opening: string;
  vision: string;
  mission: string;
  /** Why the line about the product is a danger here. */
  danger: string;
  /** A step that is hard to take back. */
  step: string;
  /** The loose aim, a yardstick for it, a level within reach, and a date. */
  aim: string;
  yard: string;
  reach: string;
  date: string;
  /** What the firm professes, and what money and rewards show. */
  says: string;
  does: string;
  truth: string;
  /** Pay that would fit the vision. */
  pay: string;
  /** Who inside should help to shape it. */
  inside: string;
}

const FIRMS: Firm[] = [
  {
    name: 'Saraswati Prints', opening: 'Saraswati Prints writes on its gate: “We print the best telephone books.” Fewer people use them each year. The staff paper says “Our people come first”, but training got ₹ 1 lakh last year and new presses ₹ 80 lakh. A manager proposes the aim “to win some new customers”.',
    vision: '“One day, everyone in our state will find the help they need within a minute”', mission: '“We help people and local firms to find one another”', danger: 'people still look for addresses, but no longer in a printed book', step: 'the firm could train half of its setters for digital work and sell its oldest press',
    aim: 'to win some new customers', yard: 'the number of local firms that pay for an entry', reach: '300 firms, if 200 have joined so far', date: 'by 31 March of the next year',
    says: 'that its people come first', does: '₹ 1 lakh went to training and ₹ 80 lakh to presses', truth: 'output on faster presses', pay: 'a reward for each search that ends well and not for each page printed', inside: 'the setters and the sellers who talk to local firms',
  },
  {
    name: 'Himgiri Lamps', opening: 'Himgiri Lamps describes itself as “the leading maker of kerosene lamps”. Village after village now gets solar light. The yearly report calls safety its first aim, but the works manager’s bonus depends only on the number of lamps. A director proposes the aim “to make our lamps safer soon”.',
    vision: '“No child in the hills will have to stop reading because it is dark”', mission: '“We bring safe and cheap light to homes without steady power”', danger: 'homes still need light, but they no longer need kerosene for it', step: 'the firm could build a hall for solar lamps and close one of the two kerosene lines',
    aim: 'to make our lamps safer soon', yard: 'the number of burns reported for each 10,000 lamps sold', reach: 'a fall from 12 to 6, which a better burner makes possible', date: 'within the next twelve months',
    says: 'that safety is its first aim', does: 'the bonus of the works manager depends on the number of lamps alone', truth: 'a high output of lamps', pay: 'a bonus that falls with each lamp that comes back as unsafe', inside: 'the workers at the burners and the agents in the villages',
  },
  {
    name: 'Cauvery Coaches', opening: 'Cauvery Coaches calls itself “owner of the largest fleet of diesel coaches”. Students now share cars by phone. In speeches the owner praises punctuality, but drivers are promoted for full coaches, even if they leave late to fill them. The owner’s new aim is “to be much more punctual”.',
    vision: '“Nobody in our district will miss a chance for want of a ride”', mission: '“We bring students and workers to their places on time and at a fair price”', danger: 'students want to arrive, and a shared car can do that as well as a coach', step: 'the firm could sign contracts for ten years with colleges and buy small electric buses',
    aim: 'to be much more punctual', yard: 'the share of trips that arrive no more than five minutes late', reach: '92%, if it is 84% today', date: 'by the end of the winter term',
    says: 'that punctuality matters most', does: 'drivers are promoted for full coaches, even if they leave late', truth: 'full coaches', pay: 'promotion for drivers who arrive on time', inside: 'the drivers, who know the roads and the students',
  },
  {
    name: 'Vaigai Sweets', opening: 'Vaigai Sweets has the line “We make sugar sweets as in 1950” on each box. Doctors warn against sugar, and young buyers turn away. The firm’s website speaks of healthy food, but all of the ₹ 40 lakh for new recipes went into sweeter syrups. The sales head wants “to do something for health”.',
    vision: '“Every feast in our land shall leave people happy and healthy”', mission: '“We give families small moments of joy to share at a feast”', danger: 'families still want to share a treat, but not always one made of sugar', step: 'the firm could set up a kitchen that works only with fruit, nuts and millet',
    aim: 'to do something for health', yard: 'the share of sales that comes from sweets without added sugar', reach: '15%, if it is 5% now', date: 'by the next festival season',
    says: 'that it cares for healthy food', does: 'all of the ₹ 40 lakh for recipes went into sweeter syrups', truth: 'ever sweeter goods', pay: 'a prize for the cooks whose recipe needs the least sugar and still sells', inside: 'the cooks and the staff of the shops',
  },
  {
    name: 'Satpura Post', opening: 'Satpura Post tells its staff: “We carry letters.” Letters fall by a tenth each year, while parcels grow. A poster says “The customer is king”, yet last year ₹ 60 lakh went into the head office and nothing into counters. The new head wants “to shorten the queues”.',
    vision: '“No village in these hills will be cut off from the rest of the country”', mission: '“We carry whatever people wish to send, to every door in the hills”', danger: 'people still want to send things, but they write messages on the phone', step: 'the firm could build a parcel hall and train letter carriers to deliver goods',
    aim: 'to shorten the queues', yard: 'the average time that a customer waits at the counter', reach: '6 minutes, if it is 11 now', date: 'by 30 September',
    says: 'that the customer is king', does: '₹ 60 lakh went into the head office and nothing into counters', truth: 'a finer head office', pay: 'an extra payment for branches with short waiting times', inside: 'the letter carriers, who know each door',
  },
  {
    name: 'Aravalli Stoves', opening: 'Aravalli Stoves is proud to be “the home of the iron coal stove”. Homes change to gas and electric plates. The firm says that it protects the forests, but it has cut the budget for cleaner stoves to nil and doubled the one for advertising. The founder now wants “stoves that burn less wood”.',
    vision: '“No one shall cough at the cooking place any more”', mission: '“We help families to cook quickly, cheaply and without smoke”', danger: 'families still want to cook, but they no longer want to handle coal', step: 'the firm could give up its foundry for heavy stoves and build a laboratory for clean ones',
    aim: 'stoves that burn less wood', yard: 'the kilograms of wood needed to boil ten litres of water', reach: '0.9 kg, if it takes 1.5 kg today', date: 'before the next monsoon',
    says: 'that it protects the forests', does: 'the budget for cleaner stoves is nil and the one for advertising has doubled', truth: 'higher sales of the stoves it has', pay: 'a reward for engineers for every tenth of wood that a stove saves', inside: 'the engineers and the families who test the stoves',
  },
];

const words = (f: Firm): Part => ({
  ask: `(a) Explain vision and mission and word one of each for ${f.name}. Then say what is wrong with its present line, and how the firm can show that it means its vision. (4 marks)`,
  title: '(a) Vision and mission',
  points: [
    `**Vision.** It pictures a future that the firm wants to reach. It should be vivid, credible and special to this firm. Proposal: ${f.vision}.`,
    `**Mission.** It states what the firm does now, for whom, and why it exists. Proposal: ${f.mission}.`,
    `**The present line names a product.** Such a line ties the firm to its goods and hides a change in demand. Here ${f.danger}. A line about the need leaves room for new answers.`,
    `**Commitment.** A vision is believed when steps follow that are costly and hard to take back. For example, ${f.step}.`,
  ],
  guide: ['Vision: desired future, with a line that suits the firm', 'Mission: present business and purpose, with a line that suits the firm', 'Product-oriented line: blind to a change in demand, with a fact from the case', 'Commitment by a step that is hard to take back'],
});

const objective = (f: Firm): Part => ({
  ask: `(b) “${f.aim.charAt(0).toUpperCase()}${f.aim.slice(1)}” is not yet a good objective. Name three qualities that it lacks and improve it. You may assume figures. (3 marks)`,
  title: '(b) From a wish to an objective',
  points: [
    `**Measurable.** Without a yardstick nobody can tell whether the aim has been met. A fitting yardstick is ${f.yard}.`,
    `**Specific, yet attainable.** The level wanted must be stated. It should call for effort and still be within reach, for example ${f.reach}.`,
    `**Time-bound.** Without a date the work can always be put off. The objective should name one, for example ${f.date}.`,
  ],
  guide: ['Measurable: a yardstick that fits the aim', 'Specific and attainable: a stated level within reach', 'Time-bound: a date or period'],
});

const operative = (f: Firm): Part => ({
  ask: `(b) Distinguish official from operative objectives, and show the difference at ${f.name}. (3 marks)`,
  title: '(b) Official and operative objectives',
  points: [
    `**Official objective.** This is what a firm professes in reports, posters and speeches. Here the firm says ${f.says}.`,
    `**Operative objective.** This is what a firm truly pursues. It shows in how money and rewards are given out. Here ${f.does}, so the operative objective is ${f.truth}.`,
    '**Why the gap matters.** Staff follow the money and the rewards and not the words. The firm should either act on its official objective or stop professing it, or else nobody will believe its next aim.',
  ],
  guide: ['Official objective: professed, with the words from the case', 'Operative objective: truly pursued, with money or rewards from the case', 'Consequence of the gap for staff and trust'],
});

const conditions = (f: Firm): Part => ({
  ask: '(b) A vision alone does not improve results. Explain three conditions under which it does, with reference to this firm. (3 marks)',
  title: '(b) When a vision improves results',
  points: [
    `**It speaks of customers.** A vision about the need keeps the firm open for change. Here ${f.danger}.`,
    `**People inside help to shape it.** Staff support what they have worked out themselves. Here this means ${f.inside}.`,
    `**Structure and pay fit it.** If rewards pull the other way, the vision has no effect. Fitting here would be ${f.pay}.`,
  ],
  guide: ['Vision speaks of the need of the customer', 'Staff take part in shaping it, with an example', 'Structure and pay fit it, with an example'],
});

export const aimsUnit = sceneUnit<Firm>('S02', 1, {
  title: 'Vision, mission and objectives of a firm',
  asks: 'Vision and mission worded for a firm in a changing market, then three points on an objective, on official and operative aims or on what makes a vision work',
  convention: OWN_FIGURES,
  scenes: FIRMS,
  opening: (f) => f.opening,
  first: words,
  seconds: [objective, operative, conditions],
  own: (f) => [f.vision, f.mission, f.danger, f.step],
  watch: [
    'Your own wording of a vision or mission is as good as the one shown, if it fits the firm: a future for the vision, the present business for the mission.',
    'Do not write a line that would suit any firm, such as “to be the best through quality”.',
    'Explain the term first, then use a fact from the case. Half of the mark is in the fact.',
  ],
});
