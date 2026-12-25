/** T27 word templates: kinds of maintenance, what each costs, the measures of a maintenance department and how its work is run. */
import type { Template } from '../api';
import { classifyTemplate, err, fact, factTemplate, item, matchTemplate, sceneTemplate, statementsTemplate, tfTemplate, type Fact, type Scene } from '../C/costing.shared';
import { twoMarks } from './T28.shared';

type Kind = 'break' | 'plan' | 'routine' | 'standby';
const kind = classifyTemplate<Kind>({
  id: 'T27.name-the-way',
  conceptId: 'c1',
  difficulty: 'easy',
  cats: {
    break: { label: 'Breakdown maintenance', means: 'This name fits if nothing is done until the machine has failed.' },
    plan: { label: 'Preventive maintenance', means: 'This name fits planned inspections and an exchange of parts before they fail.' },
    routine: { label: 'Routine maintenance', means: 'This name fits small care of every day or week, such as cleaning and oiling.' },
    standby: { label: 'Use of a standby machine', means: 'This name fits if another machine takes over while the first is out of use.' },
  },
  ask: 'Which name fits this way of keeping work going best?',
  hints: ['Is something done before a failure, every day, or only after it? Or does another machine step in?'],
  items: [
    item('A small fan in a store room is left alone. When it stops, an electrician repairs it the next day.', 'break', 'routine', 'Nobody touches the fan until it has failed.'),
    item('The gear of a conveyor has snapped. The fitters look for the fault, fetch the spare part and put it in while the line stands still.', 'break', 'plan', 'The work begins after the failure, and the line waits for it.'),
    item('A works has no plan for its hand drills. Each goes to the workshop only when it no longer turns.', 'break', 'plan', 'The drill is repaired after it has failed. For a cheap tool this may be the right choice.'),
    item('A pump stops during the night shift. Two fitters take it apart to see what has gone wrong, and mend it.', 'break', 'standby', 'No other pump takes over. The work waits for the repair.'),
    item('A bakery’s oven is repaired only when it no longer heats. The baker then calls a service firm.', 'break', 'routine', 'The service firm comes only after the failure.'),
    item('Every three months a boiler is opened on a fixed date, and parts that are nearly worn are exchanged.', 'plan', 'routine', 'The date is planned, and the parts are changed before they fail.'),
    item('Records show that a certain bearing seldom fails before 4,000 hours. It is exchanged after 3,600 hours, although it still runs.', 'plan', 'break', 'The part is changed before it fails, on the strength of past records.'),
    item('An inspector measures the wear of all lift ropes twice a year and has them exchanged before the limit is reached.', 'plan', 'routine', 'A planned inspection finds the weak rope in time.'),
    item('Sensors show that a motor shakes a little more each week. On Sunday, when the plant is closed, it is taken out and repaired.', 'plan', 'break', 'The motor still ran. As its measured state led to the repair, this form of prevention is also called predictive maintenance.'),
    item('During the yearly stop of a kiln, the lining is checked, and weak bricks are replaced before they fall.', 'plan', 'break', 'The work is done in a planned stop, before any failure.'),
    item('At the start of each shift, the operator wipes the machine, oils it and tightens loose screws.', 'routine', 'plan', 'This is small care that comes back every shift.'),
    item('Every evening the chips are swept from a lathe, and the oil is topped up.', 'routine', 'plan', 'Cleaning and oiling at the end of the day are routine.'),
    item('While a bottling line is running, a worker walks along it and greases the bearings from outside.', 'routine', 'standby', 'The small care is given while the line runs. It is also called running maintenance.'),
    item('Each morning a driver checks the tyres, the water and the oil of the truck before leaving.', 'routine', 'plan', 'The same small checks are made every day by the user of the truck.'),
    item('When the power of the town fails, the generator of a hospital starts within seconds.', 'standby', 'break', 'The generator stands ready and takes over at once.'),
    item('A dairy has a second cooling pump beside the first. If the first one fails, the milk is switched over to the second.', 'standby', 'plan', 'The second pump is there for the time in which the first is out of use.'),
    item('A mine has four pumps at work and a fifth that runs only when one of the four is under repair.', 'standby', 'break', 'The fifth pump keeps the work going during a repair.'),
    item('A press fails during an urgent order. The work moves to an old press that is kept for such cases.', 'standby', 'break', 'The old press is a reserve. The repair can then be done without haste.'),
  ],
});

type Cost = 'prevent' | 'repair' | 'lost' | 'reserve';
const cost = classifyTemplate<Cost>({
  id: 'T27.name-the-cost',
  conceptId: 'c2',
  difficulty: 'easy',
  cats: {
    prevent: { label: 'Cost of preventing breakdowns', means: 'This group holds inspections, planned exchanges of parts and the pay for them.' },
    repair: { label: 'Cost of repairing a breakdown', means: 'This group holds the work and the parts that put a failed machine right.' },
    lost: { label: 'Cost of the lost production', means: 'This group holds what the standstill takes away: output, sales and idle pay.' },
    reserve: { label: 'Cost of having a reserve', means: 'This group holds interest, space and care for a machine that waits for its turn.' },
  },
  ask: 'To which group of costs does this item belong?',
  hints: ['Does the cost arise before a failure, for the repair, because work stands still, or for a machine kept ready?'],
  items: [
    item('The yearly fee of a service firm that inspects all lifts on fixed dates.', 'prevent', 'repair', 'The fee is paid so that faults are found before a lift stops.'),
    item('Belts that are exchanged after 2,000 hours, although they still run.', 'prevent', 'repair', 'The belts have not failed. They are changed so that they do not.'),
    item('The pay of two inspectors who walk through the works with a checklist.', 'prevent', 'lost', 'Their work finds weak points in time.'),
    item('A device that measures how much a turbine shakes, bought to see trouble early.', 'prevent', 'reserve', 'Its purpose is to warn before a failure.'),
    item('The life that is thrown away when a part is exchanged a month too early.', 'prevent', 'lost', 'This is part of the price of acting before the failure.'),
    item('The new shaft that is put in after the old one has snapped.', 'repair', 'prevent', 'The part puts a failed machine right.'),
    item('Overtime of the fitters who mend a broken crane during the night.', 'repair', 'lost', 'The pay is for the repair itself.'),
    item('Air freight for a part that was needed at once after a failure.', 'repair', 'prevent', 'The haste comes from the failure, and the part serves the repair.'),
    item('The bill of an outside workshop for rewinding a motor that has burnt out.', 'repair', 'reserve', 'The motor has failed, and the bill is for mending it.'),
    item('Contribution on 400 bottles that could not be filled while the line stood still.', 'lost', 'repair', 'The bottles would have been made and sold without the standstill.'),
    item('Pay of six operators who wait for two hours until their machine runs again.', 'lost', 'repair', 'They are paid, but nothing is made. The repair itself is done by others.'),
    item('A penalty for late delivery, because the main press was out of order for a week.', 'lost', 'repair', 'The penalty follows from the output that was missing.'),
    item('Milk that turns sour because the cooling has failed.', 'lost', 'repair', 'The loss comes from the standstill, not from the work of mending the cooling.'),
    item('A customer who goes to another firm after two late deliveries.', 'lost', 'prevent', 'Lost trust is a cost of the standstill, although no bill shows it.'),
    item('Interest on the money that is tied up in a second compressor.', 'reserve', 'prevent', 'The second compressor costs money even if it never has to run.'),
    item('The floor space on which a spare generator stands.', 'reserve', 'lost', 'The space is used by a machine that waits.'),
    item('A test run each month of the pump that is kept for emergencies.', 'reserve', 'prevent', 'A reserve must be cared for, or it will not start when it is needed.'),
    item('The fall in value of a bus that stands in the depot for days on which another bus fails.', 'reserve', 'lost', 'A reserve loses value with time, even while it stands.'),
  ],
});

const KINDS: Fact[] = [
  fact('For a cheap machine whose stop harms nobody, waiting for the breakdown can be the best choice.', 'Waiting for a breakdown is never sensible, whatever the machine.', 'If a repair is cheap and nothing waits for the machine, inspections would cost more than they save.'),
  fact('Breakdowns come without warning, so the repair cannot be planned.', 'Breakdown maintenance lets the works choose the best day for a repair.', 'The machine chooses the moment, and often it is the worst one.'),
  fact('Preventive maintenance also costs money, as parts are changed and machines are stopped on purpose.', 'Preventive maintenance costs nothing, as it only avoids repairs.', 'Inspectors, parts and planned stops must be paid for.'),
  fact('Preventive maintenance lowers the number of breakdowns but seldom brings it down to nothing.', 'After preventive maintenance has begun, no breakdown can happen any more.', 'Some parts fail early or for reasons that no inspection shows.'),
  fact('Records of past failures show after how many hours a part should be exchanged.', 'The right time for an exchange can be found without any record of past failures.', 'Without records, the firm changes parts too early or too late.'),
  fact('In predictive maintenance, the measured state of a machine shows when a part should be changed.', 'In predictive maintenance, a part is changed on a fixed date, whatever its state.', 'Shaking, heat or wear is measured. A rise in the figures warns of a failure in time.'),
  fact('In total productive maintenance, the operators share in the care of their machines.', 'In total productive maintenance, only the fitters may care for a machine.', 'Operators clean, oil and check. Fitters do the harder work, and all share the aim of no breakdowns.'),
  fact('Cleaning, oiling and tightening screws are routine maintenance.', 'Cleaning and oiling are repairs after a breakdown.', 'Such care comes back daily or weekly and is given to machines that work.'),
  fact('Running maintenance is done while the machine goes on working.', 'Running maintenance can be done only when the plant is closed.', 'Examples are oiling from outside or watching the gauges.'),
  fact('A planned stop can be laid on a night or a holiday, when little output is lost.', 'A planned stop costs as much output as a breakdown of the same length.', 'The firm chooses the time of a planned stop. That is one of its main merits.'),
  fact('A standby machine avoids the standstill, not the repair.', 'A standby machine makes repairs unnecessary.', 'The failed machine must still be put right, but without haste.'),
  fact('The operators themselves can do much of the routine care.', 'Routine care may be given only by outside experts.', 'The person at the machine sees a loose screw or an odd noise first.'),
  fact('Fewer sudden failures also make the work safer.', 'Maintenance has an effect on costs but not on safety.', 'A snapped rope or a burst pipe can hurt people.'),
  fact('With good preventive maintenance, a firm can do with fewer reserve machines.', 'The better the preventive maintenance, the more reserve machines are needed.', 'If machines seldom fail, less has to stand ready for them.'),
  fact('A machine that sets the pace of a whole line deserves more preventive care than a single tool.', 'Every machine in a works deserves the same amount of preventive care.', 'If the pacing machine stops, the whole line stops.'),
];

const COSTS: Fact[] = [
  fact('With more preventive maintenance, the cost of breakdowns falls.', 'With more preventive maintenance, the cost of breakdowns rises.', 'Faults are found earlier, so fewer machines fail at work.'),
  fact('The best amount of preventive maintenance is where the total of both costs is lowest.', 'The best amount of preventive maintenance is where breakdowns have gone down to zero.', 'The last few breakdowns cost more to prevent than they do harm.'),
  fact('Beyond a certain point, more inspections cost more than they save.', 'Each further inspection saves more than the one before it.', 'The first inspections find the worst faults. Later ones find less and less.'),
  fact('The cost of a breakdown includes the output that is lost during the standstill.', 'The cost of a breakdown is the pay of the fitters and the parts, and nothing else.', 'In many plants the lost output is the largest part of the cost.'),
  fact('If contribution is lost, its amount depends on whether the machine is short of time.', 'Each hour of standstill costs contribution, even if the machine has much spare time.', 'With enough spare time, the lost output can be made up later.'),
  fact('A maintenance contract should be judged by its fee plus the cost of the breakdowns that remain.', 'A maintenance contract should be judged by its fee alone.', 'Few contracts end all breakdowns. The rest must still be paid for.'),
  fact('Expected breakdowns are an average over many months, not a forecast for the next one.', 'Expected breakdowns of 1.6 a month mean that no month has more than two.', 'Single months differ. The average is right for a decision that holds for years.'),
  fact('If failures come at the same rate whatever the time since the last service, a service on fixed dates prevents none of them.', 'Even if failures come at the same rate whatever the time since the last service, a service on fixed dates prevents many of them.', 'A service helps against wear. It cannot help if a machine is no worse off a year later.'),
  fact('The longer the time between two services, the more machines fail before the next one.', 'The longer the time between two services, the fewer machines fail before the next one.', 'More time passes, and the wear grows. In return, less is spent on services.'),
  fact('A long repair time lowers the hours in which a machine can be used, even if failures are rare.', 'The hours in which a machine can be used depend only on how often it fails.', 'A machine that fails once but waits a week for a part is lost for a week.'),
  fact('A standby machine pays if the standstills that it avoids cost more than its own upkeep and interest.', 'A standby machine pays as soon as it is used once a year.', 'Both sides must be put in rupees for a year.'),
  fact('Money saved by skipping services this year can come back as breakdowns next year.', 'If services are skipped and nothing fails this year, the money is saved for good.', 'Wear goes on unseen and shows later.'),
];

const ORDER: Fact[] = [
  fact('Each request for maintenance goes in writing to one central place.', 'Workers should call the nearest fitter for any repair, without a written request.', 'Without requests in one place, nobody can put urgent work first or plan the day.'),
  fact('A history card shows the repairs, parts and hours of one machine.', 'A history card shows the total repair cost of the whole works.', 'Only records by machine show which one fails too often and why.'),
  fact('Work orders tell the fitters what to do and which parts and tools to bring.', 'Fitters work faster if they find out at the machine what is wanted.', 'A second trip for a tool or part makes the standstill longer.'),
  fact('Planned maintenance is agreed with production, so that it falls in a quiet time.', 'The maintenance department sets its dates without asking production.', 'If it stops a machine in the middle of an urgent order, both sides lose.'),
  fact('With central maintenance, all fitters belong to one department and go where they are needed.', 'With central maintenance, each shop has fitters of its own.', 'One pool of fitters is used more evenly, and special skills pay.'),
  fact('With maintenance in each shop, help is near and the fitters know the machines well.', 'With maintenance in each shop, the fitters have longer ways to the machines.', 'The price for this is that one shop may have idle fitters while another waits.'),
  fact('Important spare parts must be at hand before the failure.', 'Spare parts should be bought only after a machine has failed.', 'If a part has to be ordered first, a short repair becomes a long standstill.'),
  fact('The machines whose failure does most harm come first in the plan.', 'The oldest machines come first in the plan, whatever harm their failure does.', 'An old tool in a corner may matter less than a new press on which all work depends.'),
  fact('Cost of maintenance and hours of standstill should be watched together.', 'A maintenance manager does well if the cost of maintenance falls each year.', 'Costs can be cut easily by doing nothing, until the machines fail.'),
  fact('Outside firms can be useful for rare work that needs special tools.', 'All maintenance must be done by the firm’s own workers.', 'For a lift or a boiler that is serviced twice a year, own experts would be idle most of the time.'),
  fact('Training operators to see and report small faults early saves large repairs.', 'Operators should not bother the department with small faults.', 'A strange noise today may be a broken shaft next week.'),
  fact('Someone must be responsible for each machine, and all must know who it is.', 'Maintenance works best if nobody in particular is responsible for a machine.', 'What is left to all is often done by none.'),
];

const MEASURES: (readonly [string, string])[] = [
  ['Missed inspections', 'Inspections not carried out ÷ inspections planned'],
  ['Downtime rate', 'Hours of standstill ÷ hours in which the machines should be ready'],
  ['Frequency of breakdowns', 'Number of breakdowns ÷ machine hours'],
  ['Share of planned work', 'Labour hours on planned maintenance ÷ all labour hours on maintenance'],
  ['Mean time between failures', 'Hours of running ÷ number of failures'],
  ['Mean time to repair', 'Hours of repair ÷ number of repairs'],
  ['Availability', 'Hours of running ÷ hours of running and of repair'],
  ['Cost per machine hour', 'All costs of maintenance ÷ machine hours'],
];

const ADVICE: Scene[] = [
  {
    stem: 'A works spends ₹ 40,000 a month on inspections and ₹ 1,60,000 a month on breakdowns, lost output included. A plan would raise inspections to ₹ 90,000 and cut the cost of breakdowns to ₹ 70,000. What do you advise?',
    correct: 'Take the plan, as both costs together fall by ₹ 40,000',
    wrong: [err('Refuse it, as the cost of inspections more than doubles', 'Looked at one of two costs.', 'The rise of ₹ 50,000 brings a fall of ₹ 90,000 in the other cost.', true), err('Take the plan, as it saves ₹ 90,000 in every month', 'Forgot the dearer inspections.', 'The saving on breakdowns is ₹ 90,000, but ₹ 50,000 more is spent on inspections.'), err('Refuse it, as breakdowns are still not brought to zero', 'Wanted to end all breakdowns.', 'The aim is the lowest total cost.')],
    why: 'Now ₹ 2,00,000 a month, with the plan ₹ 1,60,000. The total counts.',
  },
  {
    stem: 'A desk fan in a store costs ₹ 1,200. An inspection of each fan costs ₹ 300 and is proposed four times a year. If a fan stops, nobody is harmed and no work waits. What is the sensible way?',
    correct: 'Let the fans run, and repair or replace one when it stops',
    wrong: [err('Inspect them all, as prevention is always better than repair', 'Made a rule out of a saying.', 'The inspections of one fan would cost as much in a year as a new fan.', true), err('Keep one standby fan beside each fan that is now in use', 'Chose a costly reserve for a harmless stop.', 'No work waits for a fan, so a reserve would save nothing.'), err('Inspect them only once a year, which is a fair middle way', 'Took the middle for the best.', 'Even ₹ 300 a year saves nothing if a stop does no harm.')],
    why: 'Four inspections cost ₹ 1,200 a year, the price of a new fan. The stop itself costs almost nothing.',
  },
  {
    stem: 'One boiler gives steam to a whole textile mill. It has failed twice this year, and each time 300 workers waited for a day. The manager says that inspections are too dear at ₹ 60,000 a year. What is missing in this view?',
    correct: 'The cost of a day without steam in the whole mill',
    wrong: [err('The price that the mill once paid for the boiler', 'Looked at a sum from the past.', 'What the boiler cost does not change with inspections.', true), err('The pay of the workers, which is due in any case', 'Took idle pay as the whole loss.', 'The output of 300 workers is lost, and that is worth far more than an inspection.'), err('The repair bills of the other machines in the mill', 'Turned to other machines.', 'The question is what a failure of this boiler costs.')],
    why: 'If the boiler fails, everything stops. The cost of a breakdown is the output of the whole mill for a day.',
  },
  {
    stem: 'A bus firm’s buses are free from 23:00 to 5:00. At present, services are done between 8:00 and 16:00. A reserve bus runs in place of the one in the workshop. What would you look at first?',
    correct: 'Whether services can be done at night, without the reserve',
    wrong: [err('Whether a second reserve bus would make the days safer', 'Added cost before using free hours.', 'Another bus costs interest and space. The free hours cost only some extra pay.', true), err('Whether services can be left out in the busy months', 'Saved on care.', 'Skipped services come back as breakdowns on the road.'), err('Whether each service can be made shorter by a third', 'Cut the work and kept the bad hours.', 'The buses would still be missing in the day.')],
    why: 'A planned stop can be laid on hours in which the machine is not needed. This may save the reserve bus.',
  },
  {
    stem: 'The breakdown costs of a machine fell from ₹ 50,000 to ₹ 20,000 when it was serviced every month and not every quarter. The manager now wants a service every week, to save another ₹ 30,000. What do you say?',
    correct: 'At most ₹ 20,000 is left to save, and services would cost more',
    wrong: [err('It is right, as each step of the same kind saves the same sum', 'Carried a trend on.', 'Only ₹ 20,000 of breakdown costs is left, so ₹ 30,000 cannot be saved.', true), err('It is right, as a service every week will end all breakdowns', 'Expected no failures at all.', 'Some failures come in spite of a service, and the services themselves cost money.'), err('It is wrong, as a service should never be made more often', 'Made a rule out of one case.', 'The step from a quarter to a month may well have paid.')],
    why: 'The gain of more services gets smaller with each step, while their cost grows with their number.',
  },
  {
    stem: 'A machine can work 60 hours a week and is needed for 40. It fails about once a month for five hours. The cost accountant charges ₹ 2,000 of lost contribution for each of these hours. Is that right?',
    correct: 'No, as the lost work can be made up in the spare hours',
    wrong: [err('Yes, as output is lost in each hour of a standstill', 'Forgot the spare time.', 'The machine has 20 free hours a week in which the work can be done.', true), err('Yes, as a standstill has the same cost in every works', 'Took one price for all cases.', 'What an hour costs depends on whether the machine is short of time.'), err('No, as contribution has nothing to do with maintenance', 'Left lost sales out for good.', 'If the machine were fully used, lost contribution would count.')],
    why: 'Contribution is lost only if sales are lost. Here just extra costs, such as idle pay, count.',
  },
  {
    stem: 'Two service firms offer contracts for the same lifts. Firm A asks ₹ 30,000 a month and expects 2 breakdowns. Firm B asks ₹ 24,000 and expects 5. A breakdown costs the owner ₹ 4,000. Whom do you choose?',
    correct: 'Firm A, with ₹ 38,000 a month against ₹ 44,000',
    wrong: [err('Firm B, with ₹ 24,000 a month against ₹ 30,000', 'Compared the fees alone.', 'With B, three more breakdowns cost ₹ 12,000 more.', true), err('Firm A, with ₹ 8,000 a month against ₹ 20,000', 'Compared the breakdowns alone.', 'The fees must be paid too.'), err('Either, as both offers come to ₹ 44,000 a month', 'Added wrongly.', 'A: ₹ 30,000 + 2 × ₹ 4,000 = ₹ 38,000.')],
    why: 'Fee plus breakdowns: A ₹ 30,000 + ₹ 8,000, B ₹ 24,000 + ₹ 20,000.',
  },
  {
    stem: 'A part fails purely by chance: in any week its risk is the same, whether it is new or two years old. The firm changes it every month as a precaution. What do you think of this?',
    correct: 'It is waste, as a new part is no safer than the old one',
    wrong: [err('It is wise, as an old part is always closer to failure', 'Took age for risk.', 'By the facts given, the risk does not grow with age.', true), err('It is wise if the part is cheap, but not if it is dear', 'Looked at the price alone.', 'Even a cheap part changed for nothing is waste, as the risk stays the same.'), err('It is waste, as a part should be used for two years', 'Took a figure of the text for a limit.', 'Two years is only an example of an age. No limit follows from it.')],
    why: 'An exchange helps only against wear. If age plays no part, a reserve part at hand or a standby machine helps more.',
  },
  {
    stem: 'A press fails rarely, about once a year, but then stands still for three weeks because its main shaft must be made to order. What will help most?',
    correct: 'To keep a shaft in store, so that the repair takes a day',
    wrong: [err('To inspect the press each day, so that it fails less often', 'Worked on the number and not on the length.', 'The press fails only once a year. The harm lies in the three weeks.', true), err('To train more fitters, so that the repair goes faster', 'Mistook what the time is spent on.', 'The time goes into waiting for the shaft, not into the work.'), err('To drop all care for the press, as it so rarely fails', 'Took a rare failure for a harmless one.', 'One failure costs three weeks of output.')],
    why: 'Failures are rare, but the time to repair is long. With the part at hand, the standstill almost disappears.',
  },
  {
    stem: 'A new manager cuts the maintenance budget by half. For a year, no more machines fail than before, and the manager is praised for the saving. What should a careful owner ask?',
    correct: 'What state the machines are in, and what will fail later',
    wrong: [err('Why the budget was not cut by half some years earlier', 'Judged by one good year.', 'Wear shows late. One year without failures proves little.', true), err('Whether the budget can be cut by half once more', 'Carried the saving on.', 'The machines live on the care of earlier years.'), err('Which fitters have become idle and can be dismissed', 'Looked at pay before risk.', 'The first question is whether the machines are being worn down.')],
    why: 'Neglect does not show at once. The saving of today may be the breakdown of next year.',
  },
  {
    stem: 'A cement mill must stop for ten days each year to renew its lining. Its gears, motors and belts are also due for inspection, in four other weeks of the year. What would you suggest?',
    correct: 'Do all this work in the ten days, when the mill stands anyway',
    wrong: [err('Spread the ten days over the year as well, a day at a time', 'Turned one stop into many.', 'Each stop and new start of a mill costs time and fuel.', true), err('Leave out the four inspections, as one stop a year is enough', 'Dropped the care with the stop.', 'The parts still have to be checked. Only the date can change.'), err('Do the inspections while the mill runs, to save all stops', 'Forgot what an inspection needs.', 'Gears and motors cannot be opened while they turn.')],
    why: 'Work done in a stop that is needed anyway costs no further output.',
  },
  {
    stem: 'After a service, machines of one type fail more often in the first week than in the weeks that follow. The service is done every month. What is the first thing to look into?',
    correct: 'How the service is done, as it may itself cause faults',
    wrong: [err('Whether the service should be done every two weeks', 'Wanted more of what does harm.', 'Twice as many services would bring twice as many bad first weeks.', true), err('Whether the machines have grown too old for service', 'Blamed the age.', 'Old age would make failures rise with time, not right after a service.'), err('Whether the operators should clean the machines more', 'Turned to another kind of care.', 'The failures follow the service, so the service comes first.')],
    why: 'A wrongly fitted part or a screw left loose shows soon after the work. Better training and a check at the end of each service come first.',
  },
  {
    stem: 'The generator that a cold store keeps for power cuts has not been started for two years. In a power cut it does not start, and goods worth ₹ 5,00,000 spoil. What was the mistake?',
    correct: 'The standby itself was not tested and looked after',
    wrong: [err('A standby was kept although power cuts are rare', 'Blamed the idea of a reserve.', 'With goods worth ₹ 5,00,000, a reserve is sensible. It must also work.', true), err('Two standby generators should have been bought', 'Doubled the reserve and not the care.', 'Two that are not tested may both fail to start.'), err('The generator should have run all the time instead', 'Took constant running for care.', 'A test each month is enough and far cheaper.')],
    why: 'Regular test runs belong to the cost of a reserve. Without them it gives only a false feeling of safety.',
  },
];

const RUN: Scene[] = [
  { stem: 'In a works, operators call any fitter they know when a machine makes trouble. The head of maintenance never knows who is where. What should change first?', correct: 'Requests go in writing to one place, which gives out the work', wrong: [err('Each operator gets a list with the phone numbers of all fitters', 'Made the disorder faster.', 'The fitters would still be sent around without a plan.', true), err('Fitters may refuse any work that takes more than one hour', 'Set a limit in place of an order of work.', 'Long repairs may be the most urgent ones.'), err('Operators repair their machines themselves from now on', 'Dropped the skilled fitters.', 'Many repairs need skill and tools.')], why: 'With all requests in one place, urgent work comes first, and planned work is not forgotten.' },
  { stem: 'A pump has been repaired seven times in one year, each time by a different fitter. Nobody noticed. Which record would have shown it?', correct: 'A history card for each machine with all its repairs', wrong: [err('A time sheet for each fitter with the hours worked', 'Chose a record by person.', 'Seven fitters with one repair each look normal.', true), err('A list of all spare parts that are now in the store', 'Chose a record of stock.', 'The list shows what is there, not where parts have gone.'), err('A monthly total of what all repairs have cost', 'Chose a total.', 'One pump disappears in the total of the works.')], why: 'Repairs must be collected by machine. Then a machine that fails too often stands out.' },
  { stem: 'Fitters walk to a machine, find out what is wrong, walk back for tools and again for parts. Repairs take three hours, one hour of it real work. What helps most?', correct: 'A work order that names the fault, the tools and the parts', wrong: [err('A bonus for each fitter who walks faster than the others', 'Paid for speed in the wrong work.', 'Two of the three trips should not be needed at all.', true), err('More fitters, so that two can be sent to each machine', 'Doubled the waste.', 'Both would walk back and forth.'), err('An inspection of each machine by the head every day', 'Added checks and kept the trips.', 'The trips come from missing information about the fault.')], why: 'If the first report describes the fault well, tools and parts can be brought along at once.' },
  { stem: 'The maintenance department planned to stop the main press on Tuesday. On that day production had its most urgent order of the year, and refused. How can this be avoided?', correct: 'Both departments agree on the dates of planned stops in advance', wrong: [err('Production decides alone whether a machine is stopped at all', 'Gave all power to one side.', 'Under pressure, services would be put off again and again.', true), err('Maintenance stops the machine without telling anybody first', 'Gave all power to the other side.', 'The urgent order would then be late.'), err('Planned stops are dropped, and the press runs until it fails', 'Gave up prevention.', 'The press might then fail during the next urgent order.')], why: 'A planned stop has the merit that its time can be chosen. This needs a common plan.' },
  { stem: 'A firm has six small works, far apart. All fitters sit in the head office and travel to each repair, often for half a day. What would you change?', correct: 'Place fitters for common repairs in each works, and keep experts central', wrong: [err('Keep all as it is, as one central department is always cheaper', 'Made a rule out of one merit.', 'Here travel costs half a day for each repair, while the machines wait.', true), err('Dismiss the experts, as each works can learn all special repairs itself', 'Went to the other extreme.', 'For rare work, each works would need its own expert, mostly idle.'), err('Send all machines to the head office whenever they need a repair', 'Moved the machines and not the people.', 'This takes longer still.')], why: 'Common faults need help nearby. Rare work needs special skill, which is better used from one place.' },
  { stem: 'The report of a maintenance head shows only one figure: costs fell by 20%. In the same year, hours of standstill doubled. What is wrong with the report?', correct: 'It leaves out what the lower costs have done to the machines', wrong: [err('It should state the costs in rupees and not as a percentage', 'Looked at the form of the figure.', 'The main fault is that a second measure is missing.', true), err('It should leave out the costs, as they are of no interest', 'Dropped one half in place of adding the other.', 'Costs matter, but together with the hours of standstill.'), err('It is right, as lower costs are the aim of the department', 'Took one aim for all.', 'The aim is a low total cost, standstill included.')], why: 'Costs and standstill belong together. One can be improved easily at the expense of the other.' },
  { stem: 'A works has 200 machines and time for thorough care of 60. How should the 60 be chosen?', correct: 'By the harm that a failure does and the chance that it comes', wrong: [err('By age, the oldest 60 machines first and the rest later', 'Took age for importance.', 'A failure of an old tool may harm nobody.', true), err('By lot, so that each of the 200 has a fair chance', 'Treated machines like people.', 'Fairness plays no part. The harm of a failure does.'), err('By price, the 60 machines that cost most to buy first', 'Took price for importance.', 'A cheap pump can stop a whole plant.')], why: 'A machine that seldom fails and harms nobody needs little care. One that stops the line needs much.' },
  { stem: 'A hospital has two lifts and one engineer for all its machines. By law and for safety, the lifts need special checks twice a year. Who should do them?', correct: 'An outside firm with the special knowledge, under a contract', wrong: [err('The engineer, after buying all the special tools for lifts', 'Bought for two days a year.', 'Tools and training would be used twice a year.', true), err('A second engineer, employed only to look after the lifts', 'Hired for two days a year.', 'This person would be idle for most of the year.'), err('Nobody, as long as both of the lifts are running well', 'Waited for the failure.', 'A failure of a lift can cost lives.')], why: 'For rare work that needs special skill, a contract is cheaper than own staff.' },
  { stem: 'An operator heard a grinding noise from a gearbox for two weeks and told nobody, “as it still worked”. Then it broke. What should the works learn?', correct: 'Operators must be trained and asked to report early signs', wrong: [err('Operators must be made to pay for the machines that break', 'Looked for someone to blame.', 'Fear makes people hide faults even longer.', true), err('Gearboxes must be opened by a fitter on each working day', 'Overdid the inspection.', 'The person at the machine hears the noise for nothing.'), err('Noises have no meaning as long as the output is good', 'Repeated the mistake.', 'The noise was a warning of two weeks.')], why: 'The person at the machine notices a change first. The report must be easy and welcome.' },
  { stem: 'A repair of one hour took four days, as a bearing of ₹ 800 was not in store. The storekeeper says that the stock was cut to save money. What was forgotten?', correct: 'The cost of the standstill, which is far above that of the bearing', wrong: [err('The discount that is given if many bearings are bought at once', 'Looked at the price of the part.', 'The price of ₹ 800 is small beside four days without the machine.', true), err('The pay of the storekeeper, who has less to do with less stock', 'Looked at the store alone.', 'The harm arose at the machine.'), err('The age of the machine, as old machines need no spare parts', 'Drew a wrong conclusion about age.', 'Old machines need spare parts more than new ones.')], why: 'Parts for important machines are kept because a missing one makes a short repair long.' },
  { stem: 'The department planned 400 inspections and did 300, as the fitters were called to breakdowns. The number of breakdowns is rising. What is happening?', correct: 'Missed inspections lead to breakdowns, which leave even less time', wrong: [err('Inspections are useless, as breakdowns rise in spite of them', 'Drew the wrong conclusion.', 'A quarter of the inspections was not done at all.', true), err('The plan was too large, so it should be cut to 300 for good', 'Fitted the plan to the failure.', 'With fewer inspections, breakdowns would go on rising.'), err('Breakdowns and inspections have nothing to do with each other', 'Saw no link.', 'The same fitters do both, and one replaces the other.')], why: 'It is a circle: no time to prevent, so more failures, so still less time. Extra help for some weeks can break it.' },
  { stem: 'A firm changes a filter every month because “we have always done so”. Its records show that no filter has failed before five months. What should it do?', correct: 'Lengthen the interval step by step, and watch the records', wrong: [err('Keep the month, as a service that works should not be touched', 'Took habit for proof.', 'The records show that most of the life of the filters is thrown away.', true), err('Change filters only when they fail, as they last so long', 'Jumped to the other extreme.', 'Whether this pays depends on what a failure costs.'), err('Change them twice a month, to stay on the safe side', 'Bought safety where none was missing.', 'No filter has failed within five months.')], why: 'Intervals should follow the records. A careful step to, say, three or four months saves parts and work.' },
];

export const wordTemplates: Template[] = [
  kind,
  cost,
  factTemplate({ id: 'T27.true-about-kinds', conceptId: 'c1', difficulty: 'easy', about: 'maintenance', facts: KINDS, hints: ['Think of one cheap tool and of one machine on which a whole line depends.'] }),
  tfTemplate({ id: 'T27.tf-costs', conceptId: 'c2', difficulty: 'medium', facts: COSTS, hints: ['Which costs rise and which fall if more is done to prevent failures?'] }),
  statementsTemplate({ id: 'T27.three-statements-on-costs', conceptId: 'c2', difficulty: 'complex', about: 'the costs of maintenance', facts: COSTS, hints: ['Judge each statement by the total of all costs.'] }),
  sceneTemplate({ id: 'T27.advice-on-maintenance', conceptId: 'c2', difficulty: 'complex', scenes: ADVICE, hints: ['What does a failure cost here, and what does it cost to prevent it?'] }),
  matchTemplate({ id: 'T27.match-the-measures', conceptId: 'c6', difficulty: 'medium', intro: 'Match each measure of a maintenance department with the way it is worked out.', heads: ['Measure', 'Way of working'], pairs: MEASURES, hints: ['The name tells you what stands above the line.'] }),
  factTemplate({ id: 'T27.true-about-the-department', conceptId: 'c7', difficulty: 'medium', about: 'running a maintenance department', facts: ORDER, hints: ['What must the head of maintenance know to plan the work of the day?'] }),
  sceneTemplate({ id: 'T27.what-should-change', conceptId: 'c7', difficulty: 'medium', scenes: RUN, hints: ['What information or agreement was missing?'] }),
].map((t) => twoMarks(t as Template));
