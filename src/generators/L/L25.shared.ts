/** L25 Dishonour of cheques, Section 138: the frame, dated figures, conventions, date arithmetic and the banks of statements. */
import { factEntry } from '@/content/facts';
import { F, T, lawKit, type Stmt } from './L21.kit';

export const TOPIC = 'L25';
export const FRAME = 'Answer under the Negotiable Instruments Act, 1881, as in force now.';

export const { scenes, which, judge3, tf, match, custom } = lawKit(TOPIC, FRAME);

// ---------------------------------------------------------------- figures

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The validity of a cheque is set by the Reserve Bank, so it is a dated fact, read for the January 2027 sitting. */
const validity = factEntry('chequeValidityMonths', '2027-01-03');
export const VALIDITY_MONTHS = validity.value;
export const VALIDITY_TEXT = `${VALIDITY_MONTHS} months`;
const validFrom = (() => {
  const [y, m, d] = validity.from.split('-').map(Number) as [number, number, number];
  return `${d} ${MONTHS[m - 1]} ${y}`;
})();

// Fixed by Sections 138, 142, 143A and 148 of the Act.
export const NOTICE_DAYS = 30;
export const PAY_DAYS = 15;
export const FINE_TIMES = 2;
export const INTERIM_PCT = 20;
export const DEPOSIT_PCT = 20;

export const PERIODS = `Take the periods as: a cheque is valid for ${VALIDITY_TEXT} from its date (for cheques dated from ${validFrom}); notice of demand within ${NOTICE_DAYS} days of the information from the bank; payment within ${PAY_DAYS} days of receipt of the notice; complaint within 1 month of the date the cause of action arises.`;
export const COUNTING = 'Leave out the day a period starts from. A period in months ends on the same date of the final month, or on its last day if it has no such date. Take every date as a day on which the step can be done.';
export const CAUSE_DAY = 'The cause of action arises on the day after the days allowed for payment end.';

// ---------------------------------------------------------------- dates, by two routes

export interface Ymd {
  y: number;
  m: number;
  d: number;
}

export const addDays = (x: Ymd, n: number): Ymd => {
  const t = new Date(Date.UTC(x.y, x.m - 1, x.d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
};

/** Calendar months later; a date that the final month lacks becomes its last day. */
export function addMonths(x: Ymd, n: number): Ymd {
  const i = x.y * 12 + x.m - 1 + n;
  const y = Math.floor(i / 12);
  const m = (i % 12) + 1;
  return { y, m, d: Math.min(x.d, new Date(Date.UTC(y, m, 0)).getUTCDate()) };
}

export const fmt = (x: Ymd) => `${x.d} ${MONTHS[x.m - 1]} ${x.y}`;
export const isAfter = (a: Ymd, b: Ymd) => a.y * 10000 + a.m * 100 + a.d > b.y * 10000 + b.m * 100 + b.d;

/** Read a date such as 4 March 2026 back from a cell. */
export function parseDay(s: string | undefined): Ymd | undefined {
  const m = /^(\d{1,2}) ([A-Z][a-z]+) (\d{4})$/.exec(s ?? '');
  const month = MONTHS.indexOf(m?.[2] ?? '') + 1;
  return m === null || month === 0 ? undefined : { y: Number(m[3]), m: month, d: Number(m[1]) };
}

const monthDays = (y: number, m: number) => (m === 2 ? ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28) : [4, 6, 9, 11].includes(m) ? 30 : 31);

/** The second route, for checking: one step of the calendar at a time. */
export function walkDays(x: Ymd, n: number): Ymd {
  let { y, m, d } = x;
  for (let i = 0; i < n; i++) {
    d++;
    if (d > monthDays(y, m)) [d, m] = [1, m + 1];
    if (m > 12) [m, y] = [1, y + 1];
  }
  return { y, m, d };
}
export function walkMonths(x: Ymd, n: number): Ymd {
  let { y, m } = x;
  for (let i = 0; i < n; i++) [m, y] = m === 12 ? [1, y + 1] : [m + 1, y];
  return { y, m, d: Math.min(x.d, monthDays(y, m)) };
}

// ---------------------------------------------------------------- c1: ingredients

export const INGREDIENTS: Stmt[] = [
  T('debt', 'The cheque must have been given for a legally enforceable debt or other liability.', 'An explanation to Section 138 says so; a gift or an unlawful payment is outside it.', 'Thought every returned cheque is an offence.'),
  F('debt', 'A cheque given as a birthday gift falls within Section 138 if it is dishonoured.', 'A gift is not given to discharge a debt or liability.', 'Thought every returned cheque is an offence.'),
  T('part', 'A cheque given for only a part of a debt can fall within Section 138.', 'The section speaks of the discharge of a debt in whole or in part.', 'Thought the cheque must cover the whole debt.'),
  F('part', 'Section 138 applies only if the cheque covers the whole of the debt.', 'A cheque for a part of the debt is enough.', 'Thought the cheque must cover the whole debt.'),
  T('own', 'The cheque must be drawn on the drawer’s own bank account.', 'The section makes the drawer liable for a cheque on the drawer’s own account.', 'Overlooked whose account it is.'),
  F('instant', 'The offence is complete as soon as the bank returns the cheque unpaid to the payee.', 'It is complete only when the drawer fails to pay within 15 days of receiving the notice.', 'Stopped at the return of the cheque.'),
  T('stop', 'A drawer who stops payment without good reason can still be liable under Section 138.', 'A drawer cannot escape simply by telling the bank not to pay.', 'Thought “payment stopped” is always outside the section.'),
  F('bill', 'Section 138 applies to a dishonoured bill of exchange as it does to a cheque.', 'It applies only to cheques, which include electronic and truncated cheques.', 'Stretched the section to other instruments.'),
  T('notice', 'Without a written demand for payment there is no offence under Section 138.', 'The notice of demand is one of the conditions of the section.', 'Left out the notice.'),
  F('intent', 'The payee must prove that the drawer meant to cheat when the cheque was drawn.', 'Section 138 does not ask for proof of dishonest intention.', 'Mixed up Section 138 with cheating.'),
];

// ---------------------------------------------------------------- c2: time

export const TIMES: Stmt[] = [
  T('notice', 'The demand must be made in writing within 30 days of the bank’s information about the return.', 'The 30 days run from the day the payee hears from the bank.', 'Counted from a wrong day.'),
  F('notice', 'The 30 days for the notice run from the date written on the cheque.', 'They run from the receipt of information from the bank that the cheque has been returned.', 'Counted from the date of the cheque.'),
  T('pay', 'The drawer has 15 days from receipt of the notice to pay.', 'The 15 days run from receipt and not from sending.', 'Counted from the day of sending.'),
  F('pay', 'The 15 days for payment run from the day on which the notice was written.', 'They run from the day the drawer receives it.', 'Counted from the day of writing.'),
  T('again', 'A cheque may be presented more than once while it is valid.', 'The section limits the period of presentation, not the number of times.', 'Thought a cheque can be presented only once.'),
  F('early', 'A complaint may be filed on the day after the notice is posted.', 'The drawer must first have the full 15 days after receiving the notice.', 'Filed before the cause of action arose.'),
  T('complaint', 'The complaint must be made within one month of the date the cause of action arises.', 'Section 142 fixes this period, and the court may excuse delay for good cause.', 'Left out the period for the complaint.'),
  F('delay', 'A court can never accept a complaint filed after the one month has ended.', 'The court may accept it if the complainant shows sufficient cause for the delay.', 'Thought the period can never be extended.'),
  T('valid', 'A cheque must be presented while it is still valid.', 'A cheque presented after its period of validity cannot support a complaint under Section 138.', 'Overlooked the validity of the cheque.'),
  F('oral', 'A demand made by telephone within 30 days is a good notice under Section 138.', 'The notice has to be in writing.', 'Thought a spoken demand is enough.'),
];

// ---------------------------------------------------------------- c3: punishment and money

export const PENALTY: Stmt[] = [
  T('jail', 'The court may send the drawer to prison for a term of up to two years.', 'Section 138 fixes two years as the longest term.', 'Thought the section allows only a fine.'),
  F('jail', 'Section 138 allows the court to order a fine but never to order imprisonment.', 'The court may order imprisonment, a fine, or both.', 'Thought the section allows only a fine.'),
  T('fine', 'The fine may go up to twice the amount of the cheque, whatever the total debt is.', 'The limit is set by the amount of the cheque and not by the total debt.', 'Worked on the wrong amount.'),
  F('fine', 'The fine may go up to twice the total debt, even if the cheque was for a part of it.', 'The limit is twice the amount of the cheque.', 'Worked on the debt instead of the cheque.'),
  T('interim', 'Interim compensation cannot be more than 20% of the amount of the cheque.', 'Section 143A sets this ceiling.', 'Forgot the ceiling.'),
  F('interim', 'The court must order interim compensation in every case under Section 138.', 'Section 143A says “may”: the court decides whether to order it.', 'Took a choice for a duty.'),
  T('repay', 'If the drawer is acquitted, interim compensation must be repaid with interest.', 'Section 143A provides for repayment at the bank rate.', 'Thought the money is kept in every case.'),
  F('add', 'Interim compensation already paid is added to the fine that is payable at the end.', 'The fine or compensation is reduced by what was paid as interim compensation.', 'Added what should be taken away.'),
  T('appeal', 'An appeal court may order a deposit of at least 20% of the fine or compensation.', 'Section 148 says so, and the sum is in addition to any interim compensation paid.', 'Forgot the deposit on appeal.'),
  F('both', 'A court has to choose between imprisonment and a fine and cannot order both.', 'The section allows either or both.', 'Overlooked the words “or with both”.'),
];

// ---------------------------------------------------------------- c4: presumption and defences

export const PRESUME: Stmt[] = [
  T('presume', 'The court presumes that the holder received the cheque for a debt or liability.', 'Section 139 says so, until the drawer shows the contrary.', 'Put the first burden on the holder.'),
  F('presume', 'The holder must first prove the debt with documents before the case can go any further.', 'Section 139 starts with a presumption in favour of the holder.', 'Put the first burden on the holder.'),
  T('rebut', 'The drawer may rebut the presumption by showing that no debt probably existed.', 'The drawer need show only that this is probable, not prove it beyond reasonable doubt.', 'Thought the presumption is final.'),
  F('final', 'The presumption of a debt under Section 139 can never be displaced, whatever the evidence.', 'It lasts only until the contrary is proved.', 'Thought the presumption is final.'),
  T('belief', 'It is no defence that the drawer had no reason to think the cheque might be returned.', 'Section 140 shuts out this defence.', 'Took honest belief for a defence.'),
  F('belief', 'A drawer who honestly forgot how much was in the account has a good defence.', 'Section 140 shuts out the plea that the drawer had no reason to believe the cheque might be dishonoured.', 'Took honest belief for a defence.'),
  T('paid', 'Full payment of the cheque within 15 days of receiving the notice prevents the offence.', 'The offence needs a failure to pay within that time.', 'Thought the return alone makes the offence.'),
  F('late', 'Payment two months after the notice still wipes out the offence, without any settlement.', 'By then the offence was complete. The parties may still settle the case.', 'Took a late payment for a payment in time.'),
  T('slip', 'The bank’s slip marked “cheque returned” is accepted as proof of dishonour until disproved.', 'Section 146 lets the court presume dishonour from the slip.', 'Thought a bank officer must always give evidence.'),
  F('refuse', 'A drawer who refuses to take the notice from the postal worker has not been given notice.', 'A notice sent to the right address and refused is treated as served.', 'Let the drawer gain by refusing the notice.'),
];

// ---------------------------------------------------------------- c5: companies

export const COMPANY: Stmt[] = [
  T('charge', 'A person in charge of the company’s business when the offence was committed can be liable with it.', 'Section 141 reaches those in charge of, and responsible for, the conduct of the business.', 'Thought only the company can be liable.'),
  F('charge', 'Every director of a company is liable merely because of being a director.', 'It must be shown that the director was in charge of and responsible for the business, or was at fault.', 'Took the title for the responsibility.'),
  T('firm', 'For Section 141 a partnership firm is treated as a company and a partner as a director.', 'An explanation to the section says so.', 'Thought firms are outside the section.'),
  F('firm', 'Section 141 has nothing to say about a cheque drawn by a partnership firm.', 'For this section “company” includes a firm.', 'Thought firms are outside the section.'),
  T('care', 'A person in charge who proves all due care to prevent the offence is not liable.', 'Section 141 gives this defence, and also the defence of having no knowledge.', 'Thought there is no defence.'),
  F('holder', 'The shareholders of a company are liable for its dishonoured cheques under Section 141.', 'Holding shares does not put a person in charge of the business.', 'Took an owner of shares for a manager.'),
  T('neglect', 'A manager through whose neglect the offence was committed can be liable.', 'Section 141 covers officers who consented, connived or were at fault.', 'Looked only at directors.'),
  F('alone', 'When a company draws the cheque, only its officers and not the company can be punished.', 'The company itself is the drawer and is guilty of the offence with them.', 'Left out the company.'),
  T('nominee', 'A director nominated by the Central Government because of holding its office is exempt.', 'A proviso to Section 141 protects such nominees.', 'Treated a Government nominee like any other director.'),
  F('left', 'A director who resigned a year before the cheque was issued is liable for its dishonour.', 'The section looks at who was in charge at the time the offence was committed.', 'Overlooked the time of the offence.'),
];

// ---------------------------------------------------------------- c6: complaint and court

export const COURT: Stmt[] = [
  T('who', 'Only the payee or the holder in due course can make the complaint.', 'Section 142 requires a written complaint by one of them.', 'Thought anyone may complain.'),
  F('who', 'The bank that returned the cheque must make the complaint.', 'The complaint is for the payee or the holder in due course.', 'Gave the duty to the bank.'),
  T('settle', 'The parties may settle the case, as the offence is compoundable.', 'Section 147 says that every offence under the Act may be compounded.', 'Thought a criminal case can never be settled.'),
  F('settle', 'Once a complaint is filed the parties can no longer settle the case.', 'Section 147 allows the offence to be compounded.', 'Thought a criminal case can never be settled.'),
  T('rank', 'A Judicial Magistrate of the first class can try an offence under Section 138.', 'Section 142 rules out only courts below that rank.', 'Thought only a Court of Session can try it.'),
  F('police', 'The case starts when the police register the offence and file a report.', 'The court acts only on a written complaint by the payee or the holder in due course.', 'Used the ordinary route for a criminal case.'),
  T('place', 'If the payee pays the cheque into an account, the court is that of the payee’s home branch.', 'Section 142 looks at the branch where the payee maintains the account.', 'Chose the court of the drawer’s bank.'),
  F('place', 'The payee may file the complaint at any place in India that is convenient.', 'Section 142 fixes the place by the branch of the bank concerned.', 'Chose the court by convenience.'),
  T('written', 'The complaint has to be in writing.', 'Section 142 lets a court act only on a written complaint.', 'Thought a spoken complaint is enough.'),
  F('civil', 'A payee who complains under Section 138 gives up the right to sue for the money.', 'The criminal complaint and a civil suit for the money are separate remedies.', 'Thought the two remedies shut each other out.'),
];

export const STATEMENTS: Record<string, Stmt[]> = { INGREDIENTS, TIMES, PENALTY, PRESUME, COMPANY, COURT };
