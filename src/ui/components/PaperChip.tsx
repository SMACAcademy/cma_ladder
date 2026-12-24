import type { ReactNode } from 'react';

/** A choice of paper: a real radio button drawn as a chip, so the row is one tab stop and the arrows move the choice. */
export function PaperChip({ name, checked, onSelect, children }: { name: string; checked: boolean; onSelect: () => void; children: ReactNode }) {
  return (
    <label className="relative inline-flex max-w-full cursor-pointer">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span className="fl-chip max-w-full py-2 text-left break-words peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus">
        {children}
      </span>
    </label>
  );
}
