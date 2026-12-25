export interface Run {
  text: string;
  bold: boolean;
}

/** A spaced hyphen between two figures is a minus sign: "₹ 500 - ₹ 200" is shown as "₹ 500 − ₹ 200". */
export function minusSigns(line: string): string {
  return line.replace(/(?<=[\d)%]) - (?=[₹\d(])/g, ' − ');
}

/** A rupee sign stays on the line of its amount: the space between them does not break. */
export function keepRupees(text: string): string {
  return text.replace(/₹ (?=\d)/g, '₹\u00a0');
}

/** Splits one line on `**bold**` markers. An unpaired `**` stays as typed. Nothing else is markup. */
export function boldRuns(line: string): Run[] {
  const parts = minusSigns(line).split('**');
  if (parts.length % 2 === 0) {
    // An odd number of markers: the last one has no partner.
    const last = parts.pop() ?? '';
    parts[parts.length - 1] = `${parts[parts.length - 1] ?? ''}**${last}`;
  }
  return parts.flatMap((text, i) => (text === '' ? [] : [{ text, bold: i % 2 === 1 }]));
}
