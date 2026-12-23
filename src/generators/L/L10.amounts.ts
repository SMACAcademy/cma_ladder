/**
 * L10 amounts: the three multiple-choice templates that turn on a figure. What the agent must pay over
 * after the retainer (Sections 217, 218 and 220), the benefit of a secret dealing (Section 216) and
 * how much of an excess of authority binds the principal (Sections 227 and 228). Verify recomputes each
 * answer from the printed question.
 */
import type { McqQuestion } from '@/content/types';
import type { Template } from '../api';
import { ACT, amountOf, err, mcqBody, mcqShapeOk, meta, NIL, optionText, pickVars, rupees, WHOLE, type Body } from './L10.shared';

const figure = (cell: string | undefined) => Number((cell ?? '').replace(/[^\d]/g, ''));
const after = (text: string, words: string) => figure(new RegExp(`${words} ₹ ([\\d,]+)`).exec(text)?.[1]);

// ---------------------------------------------------------------- c7: excess of authority

export const SEPARATE_WORDS = 'each at its own stated price';
export const LUMP_WORDS = 'for one lump sum';

export const excessTemplate: Template<McqQuestion> = {
  ...meta('L10.mcq-excess-amount', 'c7', 'mcq', 'complex', 1, 2),
  generate(rng): Body<McqQuestion> | null {
    const v = pickVars(rng);
    const unit = rng.step(300, 900, 50);
    const allowed = rng.step(300, 600, 100);
    const extra = rng.step(100, 200, 50);
    if (rng.bool()) {
      const within = allowed * unit;
      const extraPrice = extra * unit;
      return mcqBody(rng, {
        prompt: { text: `${v.p} authorised ${v.a} to buy ${allowed} bags of cement. ${v.a} bought from ${v.t} ${allowed} bags of cement for ${rupees(within)} and also ${extra} bags of lime for ${rupees(extraPrice)}, ${SEPARATE_WORDS}.\n\nFor what amount is ${v.p} bound, as between ${v.p} and ${v.a}?` },
        conventions: [ACT, WHOLE],
        hints: ['Can the part within authority be separated from the rest?'],
        working: [{ title: 'Separate the parts', text: `The cement at ${rupees(within)} is within authority; the lime at ${rupees(extraPrice)} is not, and each has its own price.` }],
        explanation: `Under Section 227 only the part within authority binds, as between agent and principal: ${rupees(within)}.`,
        correct: rupees(within),
        errors: [
          err(rupees(within + extraPrice), 'Treated the whole deal as binding.', 'Section 227 cuts off the separable excess.', true),
          err(NIL, 'Applied Section 228 to a separable excess.', 'The two purchases are priced apart.'),
          err(rupees(extraPrice), 'Took the part beyond authority.', 'The lime is the excess.'),
        ],
      });
    }
    const total = allowed + extra;
    const lump = total * unit;
    const within = allowed * unit;
    const excess = extra * unit;
    return mcqBody(rng, {
      prompt: { text: `${v.p} authorised ${v.a} to buy ${allowed} bags of cement. ${v.a} bought from ${v.t} ${allowed} bags of cement and ${extra} bags of lime ${LUMP_WORDS} of ${rupees(lump)}, with no separate price for either.\n\nFor what amount is ${v.p} bound, as between ${v.p} and ${v.a}?` },
      conventions: [ACT, WHOLE],
      hints: ['Can the part within authority be separated from the rest?'],
      working: [{ title: 'Separate the parts', text: 'One lump sum for the cement and the lime: the excess cannot be separated, so Section 228 applies.' }],
      explanation: `Nil. Under Section 228 the excess cannot be separated, so ${v.p} need not recognise the transaction.`,
      correct: NIL,
      errors: [
        err(rupees(within), 'Worked out a share of the lump sum by the number of bags.', 'Section 227 applies only if the parts can be separated; the contract fixes no such price.', true),
        err(rupees(lump), 'Treated the whole deal as binding.', 'Section 228 lets the principal refuse an inseparable excess.'),
        err(rupees(excess), 'Took a share of the lump sum for the lime.', 'The lime is what the principal did not authorise.'),
      ],
    });
  },
  verify(q) {
    const text = q.prompt.text;
    let expected = NaN;
    if (text.includes(LUMP_WORDS)) expected = 0;
    if (text.includes(SEPARATE_WORDS)) expected = after(text, 'bags of cement for');
    return mcqShapeOk(q) && q.conventions.includes(ACT) && amountOf(optionText(q, q.answer)) === expected;
  },
};

export const amountTemplates: Template[] = [ excessTemplate];
