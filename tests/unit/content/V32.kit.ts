/** For the drawings of V32 to V34: which strokes touch a word, which words overlap, and which are cut off. */
interface Box { words: string; x0: number; x1: number; y0: number; y1: number }

function strokes(svg: string): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  for (const [, d, rest] of svg.matchAll(/<path d="([^"]+)"([^>]*)>/g)) {
    if (Number(/stroke-opacity="([\d.]+)"/.exec(rest!)?.[1] ?? 1) < 0.5) continue;
    let [px, py, sx, sy] = [0, 0, 0, 0];
    for (const [, c, args] of d!.matchAll(/([MLHVZ])([^MLHVZ]*)/g)) {
      const v = args!.trim().split(/[ ,]+/).map(Number);
      const [nx, ny] = c === 'Z' ? [sx, sy] : c === 'H' ? [v[0]!, py] : c === 'V' ? [px, v[0]!] : [v[0]!, v[1]!];
      if (c === 'M') [sx, sy] = [nx, ny];
      else out.push([px, py, nx, ny]);
      [px, py] = [nx, ny];
    }
  }
  return out;
}

function boxes(svg: string): Box[] {
  return [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"([^>]*)>([^<]+)</g)].map(([, px, py, attrs, words]) => {
    const wide = words!.length * (attrs!.includes('700') ? 7.5 : 7);
    const from = Number(px) - (attrs!.includes('middle') ? wide / 2 : attrs!.includes('end') ? wide : 0);
    return { words: words!, x0: from, x1: from + wide, y0: Number(py) - 10, y1: Number(py) + 3 };
  });
}

export function crossings(svg: string): string[] {
  const [, w, h] = /viewBox="0 0 (\d+) (\d+)"/.exec(svg)!;
  const [bs, faults] = [boxes(svg), [] as string[]];
  if (bs.length === 0 || strokes(svg).length < 3) return ['nothing to test'];
  bs.forEach((b, i) => {
    if (b.x0 < 0 || b.x1 > Number(w) || b.y0 < 0 || b.y1 > Number(h)) faults.push(`${b.words} is cut off`);
    for (const o of bs.slice(i + 1)) if (b.x0 < o.x1 && o.x0 < b.x1 && b.y0 < o.y1 && o.y0 < b.y1) faults.push(`${b.words} and ${o.words} overlap`);
    for (const [x1, y1, x2, y2] of strokes(svg))
      for (let k = 0; k <= 200; k++) {
        const [x, y] = [x1 + ((x2 - x1) * k) / 200, y1 + ((y2 - y1) * k) / 200];
        if (x > b.x0 - 3 && x < b.x1 + 3 && y > b.y0 - 3 && y < b.y1 + 2) { faults.push(`${b.words} is touched at ${Math.round(x)}, ${Math.round(y)}`); break; }
      }
  });
  return faults;
}
