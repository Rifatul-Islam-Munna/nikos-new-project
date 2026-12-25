import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { isIP } from "node:net";

type Rule = { key: string; limit: number; windowMs: number; cooldownMs?: number };
type Bucket = { hits: number[]; expires: number };
const processKey = randomBytes(32);

// Only accept one platform-supplied IP. Outside Vercel, proxy headers are not trusted.
export function trustedClientIp(headers: Pick<Headers, "get">) {
  if (process.env.VERCEL !== "1") return undefined;
  const value = headers.get("x-vercel-forwarded-for")?.trim();
  if (!value || value.length > 45 || !isIP(value)) return undefined;
  return isIP(value) === 6 ? new URL(`http://[${value}]/`).hostname : value;
}

export function rateKey(...parts: string[]) {
  return createHmac("sha256", processKey).update(JSON.stringify(parts)).digest("base64url");
}

// Bounded, process-local rolling windows. Vercel instances do not share counters.
// Replace this backend with a shared store if global enforcement becomes necessary.
export function createRateLimiter(maxBuckets = 4096) {
  const buckets = new Map<string, Bucket>();
  let sweepAt = 0;

  function take(rules: readonly Rule[], now = Date.now()) {
    if (now >= sweepAt || buckets.size + rules.length > maxBuckets) {
      for (const [key, bucket] of buckets) if (bucket.expires <= now) buckets.delete(key);
      sweepAt = now + 60_000;
    }
    const checked = rules.map(rule => ({
      rule,
      hits: (buckets.get(rule.key)?.hits ?? []).filter(hit => hit > now - rule.windowMs),
    }));
    if (checked.some(({ rule, hits }) => hits.length >= rule.limit ||
        (rule.cooldownMs && hits.length > 0 && now - hits[hits.length - 1] < rule.cooldownMs))) return false;
    const newBuckets = checked.filter(({ rule }) => !buckets.has(rule.key)).length;
    // Keep existing windows intact at capacity; never evict an active limiter to allow a new one.
    if (buckets.size + newBuckets > maxBuckets) return false;
    for (const { rule, hits } of checked) {
      hits.push(now);
      buckets.set(rule.key, { hits, expires: now + rule.windowMs });
    }
    return true;
  }

  return { take, reset: (key: string) => buckets.delete(key) };
}

export const loginLimiter = createRateLimiter();
export const contactLimiter = createRateLimiter();
export const chatIpLimiter = createRateLimiter();
