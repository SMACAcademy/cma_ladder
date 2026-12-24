/** Two pictures for S15: three steps (data, one process, the whole firm) and the seven layers from raw data to the user's screen. */
const esc = (x: number, y: number, t: string, more = '') => `<text x="${x}" y="${y}"${more}>${t}</text>`;

export const STEPS = [
  { name: 'Digitisation', what: 'data', example: 'paper cards are scanned' },
  { name: 'Digitalisation', what: 'one process', example: 'dates are booked by app' },
  { name: 'Transformation', what: 'the whole firm', example: 'model, work, people, culture' },
] as const;

export const LAYER_NOTES = [
  ['Data aggregation', 'gather'],
  ['Data management', 'put in order'],
  ['Workflow automation', 'software moves the work'],
  ['Process component', 'rules use the data'],
  ['Platform interface integration', 'join with core systems'],
  ['End-to-end processing', 'run without a break'],
  ['Front-end software', 'reach the user'],
] as const;

export function stagesPicture(): string {
  const out: string[] = [];
  STEPS.forEach((s, i) => {
    // Wider and taller from step to step: more of the firm is touched.
    const [w, y] = [200 + i * 76, 6 + i * 62];
    out.push(
      `<rect x="4" y="${y}" width="${w}" height="52" rx="4" fill="currentColor" fill-opacity="${0.05 + i * 0.05}" stroke="currentColor"/>`,
      esc(14, y + 21, `${s.name}: ${s.what}`, ' font-weight="700"'),
      esc(14, y + 40, s.example),
    );
  });
  out.push(esc(4, 218, 'Seven layers, from raw data to the screen', ' font-weight="700" font-size="14"'));
  LAYER_NOTES.forEach(([name, note], i) => {
    const y = 230 + i * 32;
    out.push(`<rect x="4" y="${y}" width="352" height="26" rx="3" fill="currentColor" fill-opacity="${i % 2 === 0 ? 0.1 : 0.04}" stroke="currentColor"/>`, esc(12, y + 17, `${i + 1} ${name}`), esc(348, y + 17, note, ' text-anchor="end" font-style="italic" font-size="12"'));
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 458"><g fill="currentColor" font-size="13">${out.join('')}</g></svg>`;
}

export const STAGES_ALT = `Above: three bars, each wider than the one before. Digitisation: data, for example paper cards are scanned. Digitalisation: one process, for example dates are booked by app. Transformation: the whole firm, with model, work, people and culture. Below: the seven layers in order: ${LAYER_NOTES.map(([n, t]) => `${n.toLowerCase()} (${t})`).join(', ')}.`;
