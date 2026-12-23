import { describe, expect, it } from 'vitest';
import { makeRng } from '@/generators/rng';
import { err, figureMcq, numericMcq, RUPEES, solution, type FigureFormat } from '@/generators/shared/objective';

const NOTE = RUPEES.roundingNote;
const figures: FigureFormat = { dp: 0, text: RUPEES.text, signed: false, roundingNote: NOTE };
const whole = [err(200, 'a', 'a', true), err(300, 'b', 'b'), err(400, 'c', 'c')];
const body = { prompt: { text: 'What is the amount?' }, conventions: [] as string[], ...solution({ hints: ['h'], working: [], explanation: 'e' }) };

const builders = {
  numericMcq: (answer: number, errors = whole, conventions: string[] = []) =>
    numericMcq(makeRng('note'), { ...body, conventions, answer, errors, format: RUPEES })?.conventions,
  figureMcq: (answer: number, errors = whole, conventions: string[] = []) =>
    figureMcq(makeRng('note'), { ...body, conventions, answer, errors, format: figures })?.conventions,
};

describe.each(Object.entries(builders))('the rounding note of %s', (_name, conventions) => {
  it('is added when only the right answer was rounded', () => {
    expect(conventions(100.4)).toEqual([NOTE]);
  });

  it('is added when only a wrong option was rounded', () => {
    expect(conventions(100, [err(200.4, 'a', 'a', true), ...whole.slice(1)])).toEqual([NOTE]);
  });

  it('is left out when every option is exact, and is not repeated', () => {
    expect(conventions(100)).toEqual([]);
    expect(conventions(100.4, whole, [NOTE])).toEqual([NOTE]);
  });
});
