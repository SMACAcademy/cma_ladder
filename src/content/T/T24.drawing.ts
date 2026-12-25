/**
 * Pictures for the topics on projects (T23 to T26): a network of arrows, and a bar chart over time. Both are drawn in
 * the colour of the text, so they follow the theme, at a size that reads on a phone.
 */

const line = (x1: number, y1: number, x2: number, y2: number, extra = '') => `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}" stroke="currentColor" ${extra || 'stroke-width="1.5"'}/>`;
const text = (x: number, y: number, s: string, anchor = 'middle', bold = false) => `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ''}>${s}</text>`;
const r = (n: number) => Math.round(n * 10) / 10;
const wrap = (width: number, height: number, body: readonly string[], size = 12) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><g fill="currentColor" font-size="${size}">${body.join('')}</g></svg>`;

export interface DrawnEvent {
  event: number;
  x: number;
  y: number;
  earliest: number;
  latest: number;
}
export interface DrawnArrow {
  from: number;
  to: number;
  /** 'A 3' */
  label: string;
  critical?: boolean;
  dummy?: boolean;
  /** Which side of the arrow the label stands on: 1 is left of its direction (above, for one going right). */
  side?: 1 | -1;
}

const RADIUS = 18;

/** Events as circles with the number above and the earliest and latest time below; critical arrows thick, dummies dashed. */
export function networkPicture(width: number, height: number, events: readonly DrawnEvent[], arrows: readonly DrawnArrow[]): string {
  const at = (n: number) => events.find((e) => e.event === n) as DrawnEvent;
  const body: string[] = [];
  for (const a of arrows) {
    const [p, q] = [at(a.from), at(a.to)];
    const long = Math.hypot(q.x - p.x, q.y - p.y);
    const [ux, uy] = [(q.x - p.x) / long, (q.y - p.y) / long];
    const [sx, sy] = [p.x + ux * RADIUS, p.y + uy * RADIUS];
    const [tx, ty] = [q.x - ux * (RADIUS + 1), q.y - uy * (RADIUS + 1)];
    const [bx, by] = [tx - ux * 8, ty - uy * 8];
    body.push(line(sx, sy, bx, by, a.dummy ? 'stroke-width="1.5" stroke-dasharray="4 4"' : a.critical ? 'stroke-width="3.5"' : ''));
    body.push(`<polygon points="${r(tx)},${r(ty)} ${r(bx - uy * 5)},${r(by + ux * 5)} ${r(bx + uy * 5)},${r(by - ux * 5)}"/>`);
    if (a.label !== '') {
      const side = a.side ?? 1;
      const away = 12 + 6 * Math.abs(uy);
      body.push(text((sx + tx) / 2 + uy * side * away, (sy + ty) / 2 - ux * side * away + 4, a.label, 'middle', a.critical === true));
    }
  }
  for (const e of events) {
    body.push(`<circle cx="${e.x}" cy="${e.y}" r="${RADIUS}" fill="none" stroke="currentColor" stroke-width="1.5"/>`);
    body.push(line(e.x - RADIUS, e.y - 1, e.x + RADIUS, e.y - 1, 'stroke-width="1"'), line(e.x, e.y - 1, e.x, e.y + RADIUS, 'stroke-width="1"'));
    body.push(text(e.x, e.y - 5, String(e.event), 'middle', true), text(e.x - 8, e.y + 10, String(e.earliest)), text(e.x + 8, e.y + 10, String(e.latest)));
  }
  return wrap(width, height, body, 11);
}

export interface DrawnBox {
  id: string;
  time: number;
  /** Middle of the box. */
  x: number;
  y: number;
  /** Earliest start and finish, latest start and finish. */
  es: number;
  ef: number;
  ls: number;
  lf: number;
  after: readonly string[];
  critical: boolean;
}
const BOX = { wide: 64, high: 60 };

/** Activities as boxes: name and time on top, earliest start and finish in the middle, latest start and finish below. */
export function boxPicture(width: number, height: number, boxes: readonly DrawnBox[]): string {
  const body: string[] = [];
  for (const b of boxes) {
    for (const id of b.after) {
      const a = boxes.find((x) => x.id === id) as DrawnBox;
      const thick = a.critical && b.critical;
      // Where several arrows come in, one from above ends higher at the side of the box, so that the tips stay apart.
      const shift = b.after.length > 1 ? Math.sign(a.y - b.y) * 18 : 0;
      const [sx, sy, tx, ty] = [a.x + BOX.wide / 2, a.y, b.x - BOX.wide / 2 - 1, b.y + shift];
      const long = Math.hypot(tx - sx, ty - sy);
      const [ux, uy] = [(tx - sx) / long, (ty - sy) / long];
      const [bx, by] = [tx - ux * 8, ty - uy * 8];
      body.push(line(sx, sy, bx, by, thick ? 'stroke-width="3.5"' : ''));
      body.push(`<polygon points="${r(tx)},${r(ty)} ${r(bx - uy * 5)},${r(by + ux * 5)} ${r(bx + uy * 5)},${r(by - ux * 5)}"/>`);
    }
    const [left, top] = [b.x - BOX.wide / 2, b.y - BOX.high / 2];
    body.push(`<rect x="${r(left)}" y="${r(top)}" width="${BOX.wide}" height="${BOX.high}" fill="none" stroke="currentColor" stroke-width="${b.critical ? 3 : 1.5}"/>`);
    body.push(line(left, top + 20, left + BOX.wide, top + 20, 'stroke-width="1"'), line(left, top + 40, left + BOX.wide, top + 40, 'stroke-width="1"'), line(b.x, top + 20, b.x, top + BOX.high, 'stroke-width="1"'));
    body.push(text(b.x, top + 15, `${b.id} ${b.time}`, 'middle', true));
    const cell = BOX.wide / 4;
    body.push(text(b.x - cell, top + 35, String(b.es)), text(b.x + cell, top + 35, String(b.ef)), text(b.x - cell, top + 55, String(b.ls)), text(b.x + cell, top + 55, String(b.lf)));
  }
  return wrap(width, height, body, 13);
}

export interface Bar {
  name: string;
  start: number;
  end: number;
  /** Solid bars are critical; the others are outlined. */
  critical?: boolean;
  /** Time of work that is done: this part of the bar is filled. */
  done?: number;
  /** End of the dashed line that shows time to spare. */
  spareTo?: number;
}

/** A Gantt chart: one line for each activity, time from left to right with a mark every `every` units. */
export function ganttPicture(bars: readonly Bar[], end: number, every: number, unit: string, today?: number): string {
  const [left, top, row, width] = [96, 8, 26, 370];
  const scale = (width - left - 12) / end;
  const x = (t: number) => left + t * scale;
  const bottom = top + bars.length * row + 4;
  const body: string[] = [];
  for (let t = 0; t <= end; t += every) body.push(line(x(t), top, x(t), bottom, 'stroke-width="0.6" stroke-opacity="0.45"'), text(x(t), bottom + 14, String(t)));
  bars.forEach((b, i) => {
    const y = top + i * row + 5;
    body.push(text(2, y + 12, b.name, 'start'));
    body.push(`<rect x="${r(x(b.start))}" y="${y}" width="${r((b.end - b.start) * scale)}" height="15" ${b.critical ? 'fill="currentColor"' : 'fill="none"'} stroke="currentColor" stroke-width="1.5"/>`);
    if (b.done) body.push(`<rect x="${r(x(b.start))}" y="${y}" width="${r(b.done * scale)}" height="15"/>`);
    if (b.spareTo !== undefined && b.spareTo > b.end) body.push(line(x(b.end), y + 7.5, x(b.spareTo), y + 7.5, 'stroke-width="1.5" stroke-dasharray="3 3"'));
  });
  if (today !== undefined) body.push(line(x(today), top - 6, x(today), bottom, 'stroke-width="2.5" stroke-dasharray="6 3"'));
  body.push(line(left, bottom, x(end), bottom), text((left + width) / 2, bottom + 29, unit));
  return wrap(width, bottom + 34, body);
}

/** The normal curve from −3 to 3 standard deviations, shaded up to `z`, with a date under each mark. */
export function bellPicture(z: number, marks: readonly { at: number; label: string }[], unit: string): string {
  const [width, base, tall, left] = [370, 150, 125, 20];
  const x = (t: number) => left + ((t + 3.2) / 6.4) * (width - 2 * left);
  const y = (t: number) => base - tall * Math.exp((-t * t) / 2);
  const curve = (to: number) => Array.from({ length: Math.round((to + 3.2) * 10) + 1 }, (_, i) => -3.2 + i / 10).map((t) => `${r(x(t))},${r(y(t))}`).join(' ');
  return wrap(width, 200, [
    `<polygon points="${r(x(-3.2))},${base} ${curve(z)} ${r(x(z))},${base}" fill-opacity="0.2"/>`,
    `<polyline points="${curve(3.2)}" fill="none" stroke="currentColor" stroke-width="2"/>`,
    line(left, base, width - left, base),
    ...marks.flatMap((m) => [line(x(m.at), base, x(m.at), m.at === 0 || m.at === z ? y(m.at) : base + 5, m.at === 0 ? 'stroke-width="1" stroke-dasharray="4 3"' : 'stroke-width="1.5"'), text(x(m.at), base + 18, m.label, 'middle', m.at === z)]),
    text(width / 2, base + 40, unit),
  ]);
}
