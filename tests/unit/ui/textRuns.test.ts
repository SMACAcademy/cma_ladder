import { describe, expect, it } from 'vitest';
import { textRuns } from '@/ui/question/RichTextView';

describe('lines of learner text', () => {
  it('gathers lines that begin with "- " into one list, between plain lines', () => {
    expect(textRuns('It is drawn from left to right:\n- A square\n- A circle\nThen the ends.')).toEqual([
      { list: false, lines: ['It is drawn from left to right:'] },
      { list: true, lines: ['A square', 'A circle'] },
      { list: false, lines: ['Then the ends.'] },
    ]);
  });

  it('leaves a minus sign, a dash and a hyphen inside a line alone', () => {
    const text = '−5 is a loss\n– so is this\na one-off cost - paid once\n-5';
    expect(textRuns(text)).toEqual([{ list: false, lines: text.split('\n') }]);
  });
});
