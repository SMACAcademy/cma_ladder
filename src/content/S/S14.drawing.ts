/** Picture for S14: the loop of operational control, with the way back to the standard and to the strategy. */
const box = (x: number, y: number, w: number, h: number, lines: string[], strong = true) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="currentColor" fill-opacity="${strong ? 0.12 : 0.04}" stroke="currentColor"/>${lines
    .map((t, i) => `<text x="${x + w / 2}" y="${y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 16}" text-anchor="middle"${i === 0 && strong ? ' font-weight="700"' : ''}>${t}</text>`)
    .join('')}`;
const down = (x: number, y1: number, y2: number) => `<path d="M${x} ${y1}V${y2}M${x - 4} ${y2 - 7}L${x} ${y2}L${x + 4} ${y2 - 7}" stroke="currentColor" fill="none"/>`;

export const CONTROL_STEPS = ['1. Set standards', '2. Measure', '3. Compare', '4. Act'] as const;

export function loopPicture(): string {
  const notes = ['50 minutes, tolerance 5', 'actual time: 62 minutes', '12 above: outside the tolerance', 'which kind of action?'];
  const out: string[] = [];
  CONTROL_STEPS.forEach((s, i) => {
    const y = 6 + i * 70;
    out.push(box(60, y, 220, 48, [s, notes[i] as string]));
    if (i > 0) out.push(down(170, y - 22, y));
  });
  const y = 296;
  out.push(
    `<path d="M170 264V280H60M170 280H300" stroke="currentColor" fill="none"/>`,
    down(60, 280, y),
    down(170, 280, y),
    down(300, 280, y),
    box(4, y, 112, 58, ['Improve', 'the work', 'or the machine'], false),
    box(124, y, 112, 58, ['Revise', 'the standard'], false),
    box(244, y, 112, 58, ['Rethink', 'the strategy', '(seldom)'], false),
    // Within the tolerance: straight on with measuring.
    `<path d="M280 170H330V100H280M287 96L280 100L287 104" stroke="currentColor" fill="none" stroke-dasharray="4 3"/>`,
    '<text x="336" y="139" text-anchor="middle" transform="rotate(90 336 139)" font-size="12">within tolerance</text>',
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360"><g fill="currentColor" font-size="13">${out.join('')}</g></svg>`;
}

export const LOOP_ALT = 'Loop of operational control. Step 1, set standards: 50 minutes, tolerance 5. Step 2, measure: actual time 62 minutes. Step 3, compare: 12 above, outside the tolerance. Step 4, act, in one of three ways: improve the work or the machine, revise the standard, or, seldom, rethink the strategy. If the gap is within the tolerance, one simply goes on measuring.';
