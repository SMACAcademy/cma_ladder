/** A86.d4: theory. Two of several short questions on employee benefits, 3½ marks each. */
import { twoParts, type Part } from './A73.kit';

const BANK: Part[] = [
  {
    ask: 'Distinguish a defined contribution plan from a defined benefit plan.',
    answer: { text: 'The two differ in what the company promises, and so in who bears the risk.\n- **Defined contribution.** The company pays fixed sums into a separate fund. It owes nothing more if the fund is too small. The staff bear the risk.\n- **Accounts.** The cost of the year is the contribution for the year. What is unpaid at the year-end is a liability. No actuary is needed.\n- **Defined benefit.** The company promises the benefit itself, such as gratuity based on the last salary. It bears the risk that the benefit costs more or that the plan assets earn less.\n- **Accounts.** The obligation is measured by the projected unit credit method at present value. The balance sheet shows it less the fair value of the plan assets.' },
    points: ['What is promised: contribution or benefit', 'Who bears the risk', 'Accounts of a defined contribution plan', 'Accounts of a defined benefit plan'],
    watch: 'A fund that is guaranteed by the company, such as one with a minimum rate of interest, is a defined benefit plan.',
  },
  {
    ask: 'What are remeasurements under Ind AS 19? How are they treated under Ind AS 19 and under AS 15?',
    answer: { text: 'Remeasurements are changes in the net liability that come from neither work, nor time, nor payments. They have three sources:\n- **Actuarial gains and losses.** An assumption, such as the discount rate, is changed, or an event differs from it.\n- **Return on plan assets** above or below the interest income at the discount rate.\n- **Changes in the effect of the asset ceiling**, apart from interest on it.\n\nInd AS 19 takes them to **other comprehensive income**. They are not moved to profit or loss later, but may be moved within equity. AS 15 does not use the term. It takes actuarial gains and losses to the **statement of profit and loss at once**, together with the difference between the expected and the actual return.' },
    points: ['Actuarial gains and losses, with an example', 'Return on plan assets apart from interest income', 'Ind AS 19: other comprehensive income, never moved to profit or loss', 'AS 15: statement of profit and loss at once'],
    watch: 'Do not write that AS 15 spreads actuarial gains and losses. It recognises them in full in the year.',
  },
  {
    ask: 'What is past service cost? When is it charged under Ind AS 19 and under AS 15?',
    answer: { text: 'Past service cost is the change in the obligation for work of earlier years that arises when a plan is introduced, changed or cut back.\n- **Example.** Gratuity is raised from 15 to 20 days’ pay for each year of service, past years included.\n- **Ind AS 19.** The whole cost goes into profit or loss when the plan is changed, or with related restructuring costs or termination benefits if they are recognised earlier.\n- **AS 15.** The part for vested benefits is charged at once. The rest is spread evenly over the average time until the benefits vest.\n- **Not past service cost.** A new estimate of salaries or of the discount rate brings an actuarial gain or loss.' },
    points: ['Meaning, with an example', 'Ind AS 19: at once, in profit or loss', 'AS 15: vested part at once, the rest spread until it vests', 'Difference from an actuarial gain or loss'],
    watch: 'Ask first whether the promise has changed or only an estimate. The place in the accounts depends on it.',
  },
  {
    ask: 'How did the Labour Codes change gratuity? How is the effect on past years shown in the accounts?',
    answer: { text: 'The four Labour Codes have been in force since 21 November 2025. The Code on Social Security, 2020 replaced the Payment of Gratuity Act, 1972.\n- **Wages.** Gratuity is worked on basic pay, dearness allowance and retaining allowance. If the payments that are left out come to more than one half of the total pay, the excess is added to wages.\n- **Fixed term.** Employees on a fixed term can get gratuity in proportion after one year of service. Permanent staff still need five years.\n- **Accounts.** The rise in the obligation for past years comes from a change of the plan by law, so it is past service cost and not an actuarial loss.\n- **Which year.** The rise belongs to the year in which the Codes came into force, 2025-26. Ind AS 19 charged all of it in that year. AS 15 charged the vested part in that year and spreads the rest until it vests, so 2026-27 and later years bear a share too.\n- **Accounts of an earlier year** that were still open on 21 November 2025 keep their figures. A material effect is disclosed.' },
    points: ['Wages: at least one half of the total pay', 'Gratuity for staff on a fixed term after one year', 'Rise for past years is past service cost', 'Ind AS 19: all in 2025-26. AS 15: vested part in 2025-26, the rest spread over later years too'],
    watch: 'Five years of service are still needed for permanent staff, except on death or disablement.',
  },
  {
    ask: 'How are short-term employee benefits treated? Take leave and bonus as examples.',
    answer: { text: 'Short-term benefits are settled within twelve months after the year of service. They are charged in the year of the work and are not discounted.\n- **Leave that can be carried forward.** It is a cost of the year in which it is earned. The liability is the sum that the company expects to pay in addition because of the unused days.\n- **Leave that lapses.** It is a cost only when it is taken. There is no liability at the year-end.\n- **Bonus and shares of profit.** They are recorded if the company has a present duty, by contract or by practice, and the sum can be estimated reliably.\n- **Leavers.** If staff have to stay until a later day to get the bonus, the estimate allows for those who will leave.' },
    points: ['Charged in the year of the work, without discounting', 'Leave carried forward, and leave that lapses', 'Bonus: present duty and reliable estimate', 'Allowance for staff who will leave'],
    watch: 'Do not provide for all unused days. Count only those that are expected to be used or paid out.',
  },
  {
    ask: 'What does the balance sheet show for a defined benefit plan? What is the asset ceiling?',
    answer: { text: 'The balance sheet shows one net sum: the present value of the obligation less the fair value of the plan assets.\n- **Plan assets.** They are held by a separate fund, or are certain insurance policies. They may be used only for the benefits, and creditors of the company cannot reach them.\n- **Deficit.** If the obligation is higher, the difference is a liability of the company.\n- **Surplus.** If the plan assets are higher, there is an asset, but only up to the **asset ceiling**. This is the present value of refunds and of lower contributions that the company can get from the plan.\n- **Example.** With a surplus of ₹ 30,00,000 and a ceiling of ₹ 12,00,000, the asset is ₹ 12,00,000.' },
    points: ['Net sum: obligation at present value less plan assets at fair value', 'What plan assets are', 'Meaning of the asset ceiling', 'Lower of the surplus and the ceiling, with an example'],
    watch: 'Under AS 15, past service cost that has not been charged yet is deducted as well.',
  },
  {
    ask: 'What are termination benefits, and when are they recorded under Ind AS 19?',
    answer: { text: 'Termination benefits are given for the end of the employment, and not for work.\n- **Two cases.** The company ends the employment before the normal date of retirement, or an employee accepts its offer to leave in return for a payment.\n- **When.** At the earlier of two dates: when the company can no longer withdraw the offer, and when it records the costs of a related restructuring under Ind AS 37.\n- **Offers to leave.** The offer can no longer be withdrawn once the employee has accepted it, or once a law or contract stops the company from withdrawing it.\n- **Measure.** They follow the rules for short-term benefits if they are expected to be settled wholly within twelve months after the year in which they are recorded. If not, the rules for other long-term benefits apply.\n- **Not a termination benefit.** A sum for which staff have to go on working is pay for that work. So is gratuity, which is due whatever the reason for leaving.' },
    points: ['Meaning: given for the end of the employment', 'The two cases', 'Earlier of two dates: offer cannot be withdrawn, or restructuring costs recorded', 'Measurement, or what is not a termination benefit'],
    watch: 'If an offer asks staff to stay for some months, look at what is paid for those months. That part is spread over the work.',
  },
];

export const theoryUnit = twoParts('A86', 4, 'Two short answers on employee benefits', 'Two of: kinds of plans, remeasurement, past service cost, gratuity, short-term and termination benefits, and the balance sheet', BANK);
