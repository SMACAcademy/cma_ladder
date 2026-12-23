'use client';

import { useState } from 'react';
import { DISCUSSIONS_URL, REPO_URL } from '@/ui/about';
import { Button, buttonClass } from '@/ui/components/Button';
import { Card } from '@/ui/components/Card';
import { useSettings, useStore } from '@/ui/store/StoreProvider';

/** Levels passed before we ask: by then the learner knows whether the site is any use. */
export const STAR_ASK_LEVELS = 3;

/** Asks once, after a few levels are passed, for a star that helps others find the site. Any answer ends it for good. */
export function StarAsk({ levelsPassed }: { levelsPassed: number }) {
  const settings = useSettings();
  const store = useStore();
  const [closed, setClosed] = useState(false);
  if (closed || settings.starAskDone || levelsPassed < STAR_ASK_LEVELS) return null;
  const done = () => {
    setClosed(true);
    store.setSettings({ starAskDone: true }).catch((error: unknown) => console.error('Could not save the choice on this device.', error));
  };
  return (
    <Card title={`${levelsPassed} levels passed. Is this helping?`}>
      <p className="mt-1">This site is free and has no adverts. A star on GitHub helps other CMA students find it. You need a free GitHub account.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={REPO_URL} target="_blank" rel="noopener noreferrer" onClick={done} className={buttonClass('primary')}>
          Give it a star<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href={DISCUSSIONS_URL} target="_blank" rel="noopener noreferrer" onClick={done} className={buttonClass('secondary')}>
          Tell us what is missing<span className="sr-only"> (opens in a new tab)</span>
        </a>
        <Button variant="ghost" onClick={done}>
          No, thanks
        </Button>
      </div>
    </Card>
  );
}
