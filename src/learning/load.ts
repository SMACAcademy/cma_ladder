import type { TopicPack } from '@/content/types';
import { catalogue } from '@/generated/catalogue';
import type { Template } from '@/generators/api';
import { CONFIG } from './config';

export interface LoadedTopic {
  pack: TopicPack;
  templates: Template[];
}

/** A known topic's code did not arrive: it failed to load, or took longer than the time limit. `topicId` names the topic. */
export class TopicLoadError extends Error {
  readonly topicId: string | undefined;

  constructor(message: string, options?: { cause?: unknown; topicId?: string }) {
    super(message, options && 'cause' in options ? { cause: options.cause } : undefined);
    this.name = 'TopicLoadError';
    this.topicId = options?.topicId;
  }
}

/** True when the device reports a connection. */
export type OnlineReader = () => boolean;

/** Reads `navigator.onLine` where there is one; anywhere else (Node scripts) counts as online. */
const deviceOnline: OnlineReader = () => (globalThis as { navigator?: { onLine?: boolean } }).navigator?.onLine !== false;

const loading = new Map<string, Promise<LoadedTopic>>();

/** `promise`, or a rejection with `timeoutError()` once `ms` pass without it settling. */
function withTimeout<T>(promise: Promise<T>, ms: number, timeoutError: () => Error): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(timeoutError()), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * A topic's code, or a TopicLoadError when it fails or takes longer than `CONFIG.topicLoadTimeoutMs` (the offline or
 * online limit, chosen by `isOnline` when the load starts), so a screen never waits forever.
 */
export function topicCode<T>(topicId: string, code: Promise<T>, isOnline: OnlineReader = deviceOnline): Promise<T> {
  const limit = isOnline() ? CONFIG.topicLoadTimeoutMs.online : CONFIG.topicLoadTimeoutMs.offline;
  const failed = code.catch((error: unknown) => {
    throw new TopicLoadError(`Topic '${topicId}' could not be loaded`, { cause: error, topicId });
  });
  return withTimeout(failed, limit, () => new TopicLoadError(`Topic '${topicId}' did not load within ${limit} ms`, { topicId }));
}

/**
 * Loads a topic's pack and generator templates through the generated catalogue.
 * One in-flight (or settled) promise is kept per topic id; a failed load is forgotten so it can be retried.
 * A known topic that does not load in time (see `topicCode`) rejects with a TopicLoadError.
 */
export function loadTopic(topicId: string, isOnline: OnlineReader = deviceOnline): Promise<LoadedTopic> {
  const existing = loading.get(topicId);
  if (existing) return existing;
  if (!Object.hasOwn(catalogue, topicId)) {
    return Promise.reject(new Error(`Unknown topic '${topicId}'`));
  }
  const entry = catalogue[topicId];
  if (!entry) return Promise.reject(new Error(`Unknown topic '${topicId}'`));
  const promise = topicCode(topicId, Promise.all([entry.pack(), entry.templates()]), isOnline).then(
    ([p, t]): LoadedTopic => ({ pack: p.pack, templates: t.templates }),
  );
  loading.set(topicId, promise);
  promise.catch(() => {
    if (loading.get(topicId) === promise) loading.delete(topicId);
  });
  return promise;
}
