import { EmptyState } from '@/ui/components/EmptyState';

/** Shown when the code of the written questions did not arrive, most often offline before the paper is downloaded. */
export function DeskNotLoaded() {
  return (
    <EmptyState title="The written questions could not be opened">
      Check your connection, then open this page again. To use them offline, download the paper from its page first.
    </EmptyState>
  );
}
