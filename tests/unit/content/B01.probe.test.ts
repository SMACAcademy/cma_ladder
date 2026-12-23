/**
 * Examiner's probe for the business communication topics (B01 to B05). Each printed scene is judged by
 * rules written apart from the banks, and every scene in a bank must be reached and settled by one rule.
 */
import { describe, expect, it } from 'vitest';
import type { Template } from '@/generators/api';
import { templates as b01 } from '@/generators/B/B01';
import * as bank1 from '@/generators/B/B01.bank';
import { templates as b02 } from '@/generators/B/B02';
import * as bank2 from '@/generators/B/B02.bank';
import { templates as b03 } from '@/generators/B/B03';
import * as bank3 from '@/generators/B/B03.bank';
import { templates as b04 } from '@/generators/B/B04';
import * as bank4 from '@/generators/B/B04.bank';
import { templates as b05 } from '@/generators/B/B05';
import * as bank5 from '@/generators/B/B05.bank';
import { answerOf, build, find } from './B01.kit';

const CASES: [id: string, templates: Template[], size: number, rules: Record<string, RegExp>][] = [
  ['B01.element-scene', b01, bank1.ELEMENT_SCENES.length, {
    Sender: /Think of the finance head/,
    Encoding: /act of (choosing|turning)/,
    Message: /Think of this content/,
    Channel: /app itself|what is being chosen/,
    Receiver: /Think of the drivers/,
    Decoding: /works out that|act of taking a meaning/,
    Feedback: /what (this reply is|the answers are) to/,
    Noise: /Think of the drill/,
  }],
  ['B01.marketing-mode', b01, bank1.MARKETING_SCENES.length, {
    Advertising: /pays for a|hoardings/,
    'Direct marketing': /past customers chosen|telephones customers/,
    'Sales promotion': /coupon|free samples/,
    'Personal selling': /sits with a buyer|visits a shopkeeper/,
    'Public relations': /press/,
  }],
  ['B01.spoken-format', b01, bank1.FORMAT_SCENES.length, {
    'Group discussion': /share ideas|talk it over/,
    Debate: /against it|opposite sides/,
    Speech: /from a stage|from the dais/,
    Presentation: /charts on a screen|set of slides/,
    Interview: /panel at/,
  }],
  ['B02.named-barrier', b02, bank2.NAMED_SCENES.length, {
    'Halo effect': /fluent English|well dressed|won a prize/,
    'Information overload': /140 slides|200 emails|ten manuals/,
    'Use of jargon': /SMPS|technical terms/,
    'Premature evaluation': /only the first sentence|Two minutes into/,
    'Fear of a superior': /does not tell|all is well/,
  }],
  ['B03.letter-kind', b03, bank3.LETTER_SCENES.length, {
    'Enquiry letter': /before deciding to buy|wants a sample/,
    'Quotation letter': /as .+ had asked|In answer to/,
    'Order letter': /send 200 cartons|supply 12 fans/,
    'Complaint letter': /cracked|only 9 of the 15/,
    'Recovery letter': /unpaid|overdue/,
  }],
  ['B03.audience-kind', b03, bank3.AUDIENCE_SCENES.length, {
    'Friendly audience': /praise it|pleased with it/,
    'Uninformed audience': /never heard|do not know what/,
    'Apathetic audience': /could not care less|yawning/,
    'Hostile audience': /petition|refused to accept/,
  }],
  ['B04.culture-term', b04, bank4.CULTURE_SCENES.length, {
    'High-context communication': /polite no|nobody states|long talks about family/,
    'Low-context communication': /Clause 7|spell out every|says exactly what is meant/,
    Ethnocentrism: /others are backward|differ from those at home/,
    Stereotyping: /everyone from that state|people from that country/,
    'Cultural sensitivity': /without calling it odd|with no remarks/,
  }],
  ['B05.data-role', b05, bank5.ROLE_SCENES.length, {
    'Data Principal': /to receive a parcel|its patient/,
    'Data Fiduciary': /decides which|decides to collect/,
    'Data Processor': /as the bank directs|on the hotel’s instructions/,
    'Data Protection Board': /that body\?/,
  }],
  ['B05.document-kind', b05, bank5.PAPER_SCENES.length, {
    'Product disclaimer': /Harmful if swallowed|not safe above/,
    'Non-disclosure agreement': /not (to reveal|to reveal it)/,
    'Financial report': /what it owns and owes|must not hide its losses/,
    'Contract of sale': /fixes the goods|the dealer accepts/,
    Minutes: /signed record|voted against/,
    Advertisement: /lasts twice as long|hoping to raise sales/,
  }],
  ['B05.source-term', b05, bank5.SOURCE_SCENES.length, {
    Citation: /in brackets|leads to the seventh/,
    'Reference list': /of no others|and nothing else/,
    Bibliography: /only 12 of them|never cites/,
    Plagiarism: /lets readers think|says nothing of where/,
    Paraphrase: /in new words|simpler language/,
    'Direct quotation': /word for word|exactly, in quotation marks/,
  }],
];

/** The printed prompt with the names of people and firms taken out, so that one scene counts once. */
const PEOPLE = /Meera|Arjun|Farhan|Gurpreet|Lakshmi|Joseph|Nandini|Tenzin|Imran|Kavya|Suresh|Ananya|Rahul|Fatima|Venkat|Pooja|Harish|Sneha|Deepak|Zoya/g;
const FIRMS = /Suvarna Textiles|Nilgiri Foods|Konark Tools|Tapti Plastics|Himadri Paints|Kaveri Pumps|Malwa Ceramics|Chilika Exports|Aravali Cycles|Godavari Paper/g;
const bare = (s: string) => s.replace(PEOPLE, 'P').replace(FIRMS, 'F');

describe('B01 to B05: scenes judged apart from the banks', () => {
  for (const [id, templates, size, rules] of CASES) {
    it(`${id}: every scene is reached, and one rule settles it`, () => {
      const seen = new Set<string>();
      for (let seed = 1; seed <= 400; seed++) {
        const q = build(find(templates, id), seed);
        seen.add(bare(q.prompt.text));
        const hits = Object.keys(rules).filter((k) => rules[k]?.test(q.prompt.text));
        expect(hits, q.prompt.text).toEqual([answerOf(q)]);
      }
      expect(seen.size).toBe(size);
    });
  }

  it('a reply is never offered against the message, since a reply is a message too', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const q = build(find(b01, 'B01.element-example'), seed);
      if (!q.prompt.text.includes('the message?')) continue;
      for (const o of q.options) expect(o.text, `seed ${seed}`).not.toMatch(/nod|reply/);
    }
  });
});
