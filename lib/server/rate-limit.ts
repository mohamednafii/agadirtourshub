import "server-only";

/** Sliding window, in memory. Enough to stop password guessing and form spam on a small site. */
class RateLimiter {
  private hits = new Map<string, number[]>();
  constructor(
    private limit: number,
    private windowMs: number,
  ) {}

  private recent(key: string): number[] {
    const list = (this.hits.get(key) ?? []).filter((t) => Date.now() - t < this.windowMs);
    if (list.length) this.hits.set(key, list);
    else this.hits.delete(key);
    return list;
  }
  blocked(key: string) {
    return this.recent(key).length >= this.limit;
  }
  hit(key: string) {
    if (this.hits.size > 5000) for (const k of [...this.hits.keys()]) this.recent(k);
    this.hits.set(key, [...this.recent(key), Date.now()]);
  }
  reset(key: string) {
    this.hits.delete(key);
  }
}

// Each route is bundled separately: globalThis keeps one shared counter.
const store = globalThis as unknown as { __athLimits?: { login: RateLimiter; forms: RateLimiter } };
const limits = (store.__athLimits ??= { login: new RateLimiter(5, 15 * 60_000), forms: new RateLimiter(8, 60 * 60_000) });

export const loginFailures = limits.login;
export const publicForms = limits.forms;
