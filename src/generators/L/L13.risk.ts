/**
 * L13 risk (concept c4): under Section 26 the risk passes with the property, whether delivery has
 * been made or not, unless otherwise agreed; where delivery is delayed through the fault of either
 * party, the party at fault bears any loss that would not have happened but for that fault.
 */
import type { Template } from '../api';
import {
  firmSlots, tfTemplate, type TfPair
} from './L13.shared';

export const RISK_PAIRS: readonly TfPair[] = [
  {
    truth: 'Once the property in the goods has passed from %A% to %B%, the goods are at the risk of %B%, whether delivery has been made or not.',
    lie: 'Even after the property in the goods has passed from %A% to %B%, the goods stay at the risk of %A% until they are delivered to %B%.',
    rule: 'Under Section 26, unless otherwise agreed, the risk stays with the seller until the property passes, and once it passes they are at the risk of the buyer, whether delivery has been made or not.',
    slip: 'Tied the risk to delivery.',
    slipWhy: 'The risk follows the property, not possession.',
  },
  {
    truth: 'Where delivery is delayed through the fault of %A%, the goods are at the risk of %A% for any loss that would not have happened but for that fault, even if the property has passed to %B%.',
    lie: 'Where delivery is delayed through the fault of %A%, the goods are still at the risk of %B% for every loss, because the property has passed to %B%.',
    rule: 'Under the proviso to Section 26, where delivery is delayed through the fault of either party, the goods are at the risk of the party at fault as regards any loss which might not have occurred but for that fault.',
    slip: 'Ignored the fault proviso.',
    slipWhy: 'A party who causes the delay cannot shift onto the other a loss that the delay itself caused.',
  },
  {
    truth: '%A% and %B% may agree that the risk passes to %B% at a different time from the property.',
    lie: 'The risk always passes from %A% to %B% at the same time as the property, whatever %A% and %B% agree.',
    rule: 'Section 26 lays down that the risk follows the property only unless otherwise agreed, so the parties may separate the two.',
    slip: 'Treated the rule on risk as fixed.',
    slipWhy: 'The rule applies only where the parties have not agreed otherwise.',
  },
  {
    truth: 'Where the property has passed but %A% still holds the goods for %B%, %A% remains responsible as a bailee for taking reasonable care of them.',
    lie: 'Where the property has passed but %A% still holds the goods for %B%, %A% owes no duty of care at all, because the goods are at the risk of %B%.',
    rule: 'Section 26 does not affect the duties or liabilities of either party as a bailee or custodier of the goods of the other.',
    slip: 'Thought the passing of risk ends every duty of the party holding the goods.',
    slipWhy: 'The holder of the goods of another still owes the care of a bailee.',
  },
];

export const tfRiskTemplate = tfTemplate({
  id: 'L13.tf-risk',
  version: 2,
  conceptId: 'c4',
  difficulty: 'medium',
  pairs: RISK_PAIRS,
  slots: firmSlots,
  hints: ['Recall Section 26: the general rule, the words “unless otherwise agreed”, the fault proviso and the duties of a bailee.'],
});

// ---------------------------------------------------------------- c4: long case on risk

export const riskTemplates: Template[] = [ tfRiskTemplate,] as Template[];
