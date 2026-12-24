/** The operating system as a drawing: inputs, conversion and outputs in a row, with feedback and control below. In the colour of the text. */

const box = (x: number, y: number, w: number, h: number, head: string, lines: readonly string[]) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="currentColor" stroke-width="1.4"/><text x="${x + w / 2}" y="${y + 18}" text-anchor="middle" font-weight="700">${head}</text>${lines
    .map((t, i) => `<text x="${x + w / 2}" y="${y + 36 + i * 15}" text-anchor="middle">${t}</text>`)
    .join('')}`;
const arrow = (points: string) => `<polyline points="${points}" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
const tip = (x: number, y: number, way: 'right' | 'up' | 'left') =>
  `<path d="${way === 'right' ? `M${x},${y} l-8,-4 v8 z` : way === 'left' ? `M${x},${y} l8,-4 v8 z` : `M${x},${y} l-4,8 h8 z`}" fill="currentColor"/>`;

export const systemDrawing = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 232"><g fill="currentColor" font-size="12">${[
  box(4, 10, 104, 116, 'Inputs', ['material', 'people', 'money', 'machines', 'information']),
  box(138, 10, 104, 116, 'Conversion', ['change of form,', 'place, owner,', 'or state of', 'a customer']),
  box(272, 10, 104, 116, 'Outputs', ['goods', 'services', '(and waste)']),
  arrow('108,68 132,68'), tip(138, 68, 'right'),
  arrow('242,68 266,68'), tip(272, 68, 'right'),
  box(108, 176, 164, 50, 'Feedback and control', ['compare with the plan']),
  arrow('324,126 324,201 278,201'), tip(272, 201, 'left'),
  arrow('190,176 190,132'), tip(190, 126, 'up'),
  arrow('108,201 56,201 56,132'), tip(56, 126, 'up'),
].join('')}</g></svg>`;
