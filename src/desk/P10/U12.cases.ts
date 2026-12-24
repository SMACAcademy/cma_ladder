/** U12.d1: four cases on cost records and cost audit, with one question of theory. */
import { point, type Part } from './U01.kit';
import { caseUnit, kase, type Case } from './U08.kit';

const DRAWERS: readonly (readonly Case[])[] = [
  [
    kase('A cement maker has moved its whole business into a special economic zone. The Registrar’s office asks why there is no cost audit, though all limits of turnover are reached.', 'no audit needed', 'Rule 4(3) frees a company that operates from a special economic zone from the audit. The cost records are still kept.', 'zone frees from the audit, not from records'),
    kase('A tyre maker earns 60% of its revenue by exports in foreign exchange and therefore leaves out the cost audit, though all limits of turnover are reached.', 'not allowed', 'Exports in foreign exchange have to exceed 75% of the total revenue.', 'more than 75% needed'),
    kase('A chain of hotels with a turnover of ₹ 400 crore keeps no cost records under the rules.', 'in order', 'Hotels are on neither of the two lists of rule 3.', 'service is not on a list'),
    kase('A power company keeps no cost records, “as our prices are fixed by an authority anyway”. Its turnover is ₹ 500 crore.', 'not allowed', 'Electricity is on the list of regulated sectors, and the turnover is far above ₹ 35 crore.', 'regulated sector, records needed'),
  ],
  [
    kase('The auditor under section 139 is also a cost accountant in practice, and is appointed as cost auditor of the same company.', 'not allowed', 'Section 148(3) bars the auditor of the accounts from the cost audit of the same company.', 'auditor under section 139 is barred'),
    kase('A chartered accountant with great knowledge of steel plants is appointed as cost auditor.', 'not allowed', 'Only a cost accountant with a valid certificate of practice can be cost auditor.', 'cost accountant in practice needed'),
    kase('The internal auditor of the company, a cost accountant in practice, is appointed as its cost auditor.', 'not allowed', 'Internal audit is one of the services that an auditor may not give to the company at the same time.', 'internal auditor is barred'),
    kase('A firm of cost accountants in practice without ties to the company is appointed for the third year in a row.', 'in order', 'The appointment is made for each year, and the rules do not bar a new one.', 'yearly appointment may be repeated'),
  ],
  [
    kase('The members appoint the cost auditor at the annual general meeting for five years.', 'not correct', 'The board appoints the cost auditor, and it does so for each financial year.', 'board, each year'),
    kase('The board removes the cost auditor by a resolution on the same day, without a hearing.', 'not allowed', 'Rule 6 asks for a hearing and for reasons in writing.', 'hearing and written reasons'),
    kase('The cost auditor died on 3 June. The board appointed a successor on 25 June and gave notice in Form CRA-2 on 10 July.', 'in order', 'The board has 30 days for the vacancy, and the notice follows within 30 days of the appointment.', '22 days and 15 days, 30 allowed each'),
    kase('The board has fixed the fee of the cost auditor. The members are never asked about it.', 'not correct', 'The shareholders have to ratify the fee.', 'fee is ratified by the shareholders'),
  ],
  [
    kase('The cost auditor sends the report to the Central Government only, and not to the board.', 'not correct', 'The report goes to the board. The company then files it with the Central Government.', 'board first, company files'),
    kase('The company files the report with a qualification and does not say a word on it.', 'not allowed', 'Section 148(6) asks for full information and explanation on each qualification.', 'explanation on each qualification'),
    kase('A cost auditor learns that the plant manager has cheated the company of ₹ 3 crore and says, “Frauds are for the other auditor.”', 'not correct', 'Section 143(14) extends the duty to report frauds to the cost auditor.', 'fraud duty covers the cost auditor'),
    kase('The financial year ended on 31 March. The cost auditor gave the report on 20 September, and the company filed it on 12 October.', 'in order', 'The report was due within 180 days, by 27 September, and the filing within 30 days of its receipt.', '173 days and 22 days'),
  ],
];

const THEORY: readonly Part[] = [
  {
    ask: 'Distinguish the cost audit from the audit of the yearly accounts in three points.',
    title: 'Cost audit and financial audit',
    points: [
      point('Object', 'the cost audit examines the cost records of products and services, and the other audit examines the yearly accounts.', 'cost records, or yearly accounts'),
      point('Appointment', 'the board appoints the cost auditor, and the members as a rule appoint the auditor of the accounts.', 'board, or members'),
      point('Report', 'the cost audit report goes to the board and is filed by the company, and the other report goes to the members.', 'to the board, or to the members'),
    ],
  },
  {
    ask: 'State three uses of a cost audit, to the company or to the State.',
    title: 'Uses of a cost audit',
    points: [
      point('Decisions', 'dependable costs help to decide on prices, on the product mix and on making or buying.', 'prices and product mix'),
      point('Efficiency', 'it shows idle capacity and waste, so that the management can act.', 'idle capacity and waste'),
      point('State', 'audited costs help to judge tariffs, prices and protection.', 'tariffs and protection'),
    ],
  },
  {
    ask: 'State three matters on which the cost auditor reports in Form CRA-3.',
    title: 'Contents of the report',
    points: [
      point('Information', 'has the auditor obtained all information and explanations that were necessary?', 'information obtained'),
      point('Records', 'has the company kept proper cost records for the products and services concerned?', 'proper cost records'),
      point('Costs', 'do the statements show cost of production, cost of sales and margin in a true and fair way?', 'true and fair view of cost and margin'),
    ],
  },
];

export const officeUnit = caseUnit('U12', 1, 'Cases: cost records and cost audit', 'Four short cases on lists, persons, appointment and report, and one question of theory', {
  story: (company) => `The following cases come from the practice of a cost accountant who advises ${company} and other companies. None of the companies is a micro or small enterprise.`,
  ask: 'Decide each case, and give the rule.',
  title: 'The four cases',
  drawers: DRAWERS,
  theory: THEORY,
  watch: ['Keep the two duties apart: **records** come first, and the **audit** has higher limits.', 'For the cost auditor the **board** acts, where for the auditor of the accounts the **members** act.', 'Being freed from the audit does not free a company from the records.'],
});
