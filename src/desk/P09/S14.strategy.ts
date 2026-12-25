/** S14.d1: four strategic controls for a plan; then feedback alone, the operational cycle, or three kinds of control. */
import { sceneUnit, type Part } from './S01.kit';

interface Plan {
  name: string;
  opening: string;
  /** Examples of the four strategic controls. */
  premise: string;
  watch: string;
  shock: string;
  milestone: string;
  /** Why yearly feedback comes too late here. */
  late: string;
  /** Operational control: standard, tolerance, actual with unit; cause; action. */
  what: string;
  standard: number;
  tol: number;
  actual: number;
  unit: string;
  cause: string;
  action: string;
  /** Personal, output and behaviour control here. */
  person: string;
  output: string;
  rule: string;
}

const PLANS: Plan[] = [
  {
    name: 'Karnali Solar', opening: 'Karnali Solar wants to become the leading supplier of solar pumps for farms within six years. The plan assumes that farmers go on getting a subsidy. It has three stages: 50 villages, 500 villages, the whole state. The board intends to compare sales with the plan once a year. “That will do,” says the chairperson.',
    premise: 'the subsidy for farmers goes on, which one person checks in each new budget', watch: 'fitters and sellers report whatever strikes them in the villages, for example a new way to store power', shock: 'a hailstorm breaks thousands of panels in a night', milestone: 'after the first 50 villages, the board looks at the results before it moves on to 500',
    late: 'if the subsidy ended in April, the board would learn of it from the sales figures of the next year', what: 'fitting a pump', standard: 180, tol: 15, actual: 225, unit: 'minutes', cause: 'the new crews do not know the pump well', action: 'a two-day course for new crews', person: 'the chief fitter visits each crew and talks through difficult cases', output: 'each crew is to fit 40 pumps a month, with at most one repeat visit', rule: 'a list of 12 steps for fitting has to be followed and signed',
  },
  {
    name: 'Gomti Schools', opening: 'Gomti Schools runs four private schools and wants to have twenty in eight years. The plan assumes that the number of children in the new suburbs keeps growing. Two schools are to open each year, on land that is bought beforehand. The board intends to look at pupils and profit once a year. “We have always done it that way,” says the head.',
    premise: 'the number of children in the suburbs goes on growing, which is compared each year with the register of births', watch: 'teachers, parents and drivers tell what they hear, for example of a new kind of lessons at home', shock: 'an epidemic closes all schools from one day to the next', milestone: 'after the first two new schools, the board looks at the results before it buys more land',
    late: 'if families moved away, the land for four more schools would already have been bought', what: 'answering a letter from parents', standard: 3, tol: 1, actual: 9, unit: 'days', cause: 'the letters lie with a clerk who is ill', action: 'a second person who opens the letters', person: 'the head of each school visits lessons and speaks with the teacher afterwards', output: 'nine pupils in ten are to reach the aim of their class', rule: 'a fixed timetable and rules for marks hold in all schools',
  },
  {
    name: 'Zorawar Foods', opening: 'Zorawar Foods wants to win half of the market for frozen meals in five years. The plan assumes that power cuts in the towns become rarer, as frozen meals need freezers at home. It begins with two cities, and twelve more are to follow. The board intends to compare profit with the budget each March. “More would only disturb our work,” says one director.',
    premise: 'power cuts become rarer, which is checked month by month in the twelve cities', watch: 'cooks, drivers and shopkeepers report what they notice, for example a fashion for fresh food from the farm', shock: 'a rival’s frozen meals poison guests at a wedding, and all shops clear their freezers', milestone: 'after the first two cities, the board looks at the results before the next twelve get freezers',
    late: 'if power cuts became more frequent in May, freezers would be bought for ten more months', what: 'filling a tray of rice', standard: 400, tol: 12, actual: 372, unit: 'grams', cause: 'the filling machine is worn', action: 'a new valve for the machine', person: 'the head cook tastes each batch together with the staff', output: 'the works is to make 20,000 meals a day with less than 1% waste', rule: 'recipes, temperatures and washing of hands are laid down exactly',
  },
  {
    name: 'Lakshmi Looms', opening: 'Lakshmi Looms wants to sell hand-woven silk abroad and to double its sales in six years. The plan assumes that weavers’ children learn the craft as well. In the first two years it opens a shop in one foreign city, and later in seven. The board intends to compare exports with the plan at the end of each year. “Silk needs patience,” says the founder.',
    premise: 'enough young people learn to weave, which is checked each year by the number of beginners in the villages', watch: 'sellers and buyers bring news from fairs, for example of a new fibre that looks like silk', shock: 'a foreign state doubles its duty on silk overnight', milestone: 'after the first shop abroad, the board looks at the results before it rents seven more',
    late: 'if young people gave up weaving, sales would show it only when no more silk could be delivered', what: 'weaving a sari of the plain kind', standard: 40, tol: 4, actual: 52, unit: 'hours', cause: 'the yarn of a new supplier breaks often', action: 'a return to the old supplier for this yarn', person: 'a master weaver sits down at the loom of the young ones and shows them how', output: 'at most two saris in a hundred may have a fault', rule: 'the number of threads and the dyes for each pattern are laid down',
  },
  {
    name: 'Trishul Buses', opening: 'Trishul Buses wants to run all its 600 buses on electricity in ten years. The plan assumes that batteries become cheaper each year. First 30 buses are changed, then 150, then the rest. The board intends to compare cost with the plan once a year. “We will see it in the accounts,” says the finance head.',
    premise: 'batteries become cheaper, which is compared each quarter with the price in the plan', watch: 'drivers and engineers report what they notice, for example trials with a new fuel', shock: 'a series of battery fires leads to a ban on one type of bus', milestone: 'after the first 30 buses, the board looks at the results before it orders 150',
    late: 'if battery prices rose in summer, 150 buses could already have been ordered at the wrong time', what: 'charging a bus at night', standard: 240, tol: 20, actual: 310, unit: 'minutes', cause: 'too many buses charge at the same hour', action: 'a new order in which the buses are plugged in', person: 'the head of the depot speaks with each driver at the start of the shift', output: 'ninety-five trips in a hundred are to arrive on time', rule: 'the driver goes through a list of checks before each trip',
  },
  {
    name: 'Neelgiri Clinics', opening: 'Neelgiri Clinics wants to bring eye operations to 200 small towns in seven years. The plan assumes that enough eye doctors will be willing to work in small towns. It begins with five towns. The board intends to compare the number of operations with the plan once a year. “Figures are figures,” says the treasurer.',
    premise: 'enough doctors are willing to come, which is checked every quarter by the number of applications', watch: 'nurses and drivers report what they notice, for example lens treatment without an operation', shock: 'a faulty batch of lenses harms patients in another state, and people stay away', milestone: 'after the first five towns, the board looks at the results before it builds in the next thirty',
    late: 'if doctors stayed away, thirty buildings could stand empty before the figures showed it', what: 'the wait of a patient', standard: 30, tol: 10, actual: 75, unit: 'minutes', cause: 'all patients are asked to come at eight o’clock', action: 'fixed times for each patient', person: 'a senior doctor stands beside the young ones during operations', output: 'at most one infection in a thousand operations is accepted', rule: 'washing and laying out of tools follow a fixed order',
  },
];

const four = (p: Plan): Part => ({
  ask: `(a) Explain the four types of strategic control and show for each how ${p.name} could use it. (4 marks)`,
  title: '(a) Four strategic controls',
  points: [
    `**Premise control.** It checks the named assumptions on which the strategy rests. Here the assumption is this: ${p.premise}. If it no longer holds, the strategy may have to change.`,
    `**Strategic surveillance.** It is a broad watch inside and outside the firm, without a fixed question. Here ${p.watch}. In this way things come to light that nobody had thought of.`,
    `**Special alert control.** A sudden event sets off a quick and thorough review of the strategy. Here an example would be this: ${p.shock}. A crisis team and an emergency plan should be ready beforehand.`,
    `**Implementation control.** The steps taken so far show whether the plan works. Critical projects are followed closely, and milestones are reviewed. An example from this plan: ${p.milestone}.`,
  ],
  guide: ['Premise control with the assumption from the case', 'Strategic surveillance as an open watch, with an example', 'Special alert control after a sudden event, with an example', 'Implementation control, with a milestone from the case'],
});

const feedback = (p: Plan): Part => ({
  ask: `(b) The board of ${p.name} wants to rely on a comparison once a year. Judge this, and compare the traditional with the contemporary approach to strategic control. (3 marks)`,
  title: '(b) Is a yearly comparison enough?',
  points: [
    '**Traditional approach.** Goals are set, the strategy is carried out, results are compared with the goals, and gaps are corrected. It is a feedback loop, often tied to the yearly plan.',
    `**Its weakness for a strategy.** It looks back, and the news comes late. An example: ${p.late}. For short, repeated work with clear standards, it is good enough.`,
    '**Contemporary approach.** Managers watch the inside and outside of the firm all the time and question the assumptions as they go. They ask whether the goals still fit the world of today, and not only whether they have been met.',
  ],
  guide: ['Traditional approach as a feedback loop in sequence', 'Weakness: time lag, shown with the case', 'Contemporary approach: continuous watch and testing of assumptions'],
});

const cycle = (p: Plan): Part => ({
  ask: `(b) For ${p.what}, ${p.name} has a standard of ${p.standard} ${p.unit} with a tolerance of ${p.tol} ${p.tol === 1 ? p.unit.slice(0, -1) : p.unit} either way. This week the average was ${p.actual} ${p.unit}, because ${p.cause}. Take this case through the steps of operational control. (3 marks)`,
  title: '(b) The steps of operational control',
  points: [
    `**Standard and measurement.** The standard is fixed beforehand: ${p.standard} ${p.unit}, with an accepted range from ${p.standard - p.tol} to ${p.standard + p.tol}. Then the actual result is measured: ${p.actual} ${p.unit}.`,
    `**Deviation and cause.** The gap is ${Math.abs(p.actual - p.standard)} ${p.unit}, which is more than the tolerance of ${p.tol}. So it is an exception that calls for a look at the cause. Here ${p.cause}.`,
    `**Corrective action.** The performance has to be put right, here by ${p.action}. The standard itself would be revised only if it no longer fitted the work, and the strategy only if its basis were gone.`,
  ],
  guide: ['Standard with range, and measured result', 'Gap compared with the tolerance, and its cause', 'Fitting corrective action, set apart from a change of standard or strategy'],
});

const kinds = (p: Plan): Part => ({
  ask: `(b) Distinguish personal, output and behaviour control, with an example of each at ${p.name}. (3 marks)`,
  title: '(b) Three kinds of control',
  points: [
    `**Personal control.** One person guides another face to face, or a team watches over its own members. Problems and new ideas come up in the talk. Here ${p.person}.`,
    `**Output control.** A target for the result is set and measured, and the way is left open. It needs a result that can be measured. Here ${p.output}.`,
    `**Behaviour control.** Rules, standard steps and budgets lay down how the work is done, so that results become predictable. Here ${p.rule}.`,
  ],
  guide: ['Personal control, with an example', 'Output control, with an example', 'Behaviour control, with an example'],
});

export const strategyUnit = sceneUnit<Plan>('S14', 1, {
  title: 'Keeping a long plan under control',
  asks: 'The four strategic controls for a plan, then three points on yearly feedback, on the steps of operational control or on three kinds of control',
  scenes: PLANS,
  opening: (p) => p.opening,
  first: four,
  seconds: [feedback, cycle, kinds],
  convention: 'Give each point two or three sentences. Where the question gives figures, use them. No others are needed.',
  own: (p) => [p.premise, p.watch, p.shock, p.milestone],
  watch: [
    'Keep premise control and surveillance apart: the first has a named question, the second has none.',
    'Give an example from the case for each type. Definitions alone earn only a part of the marks.',
    'A milestone review may end in a change of the strategy.',
  ],
});
