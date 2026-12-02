// src/lib/cache.js
// Lightweight in-memory + sessionStorage TTL cache with in-flight request deduplication.
// Prevents redundant backend/DB calls across route changes, tab switches, and Vite HMR reloads.

const memoryCache = new Map();
const pendingRequests = new Map();
const STORAGE_PREFIX = "evershine_cache_v1:";

export const DEFAULT_CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Read a cached value if it exists and has not expired.
 * @param {string} key
 * @param {number} ttlMs
 * @returns {any|null}
 */
export function getCachedValue(key, ttlMs = DEFAULT_CACHE_TTL_MS) {
  const now = Date.now();
  const memEntry = memoryCache.get(key);
  if (memEntry) {
    if (now - memEntry.ts < ttlMs) {
      return memEntry.value;
    }
    memoryCache.delete(key);
  }

  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.ts === "number" && now - parsed.ts < ttlMs) {
      memoryCache.set(key, parsed);
      return parsed.value;
    }
    sessionStorage.removeItem(`${STORAGE_PREFIX}${key}`);
  } catch {
    // Ignore storage read/parse errors
  }

  return null;
}

/**
 * Store a value in both in-memory and sessionStorage caches.
 * @param {string} key
 * @param {any} value
 */
export function setCachedValue(key, value) {
  const entry = { ts: Date.now(), value };
  memoryCache.set(key, entry);
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore sessionStorage quota errors
  }
}

/**
 * Remove a specific cache key from memory and sessionStorage.
 * @param {string} key
 */
export function invalidateCachedValue(key) {
  memoryCache.delete(key);
  pendingRequests.delete(key);
  try {
    sessionStorage.removeItem(`${STORAGE_PREFIX}${key}`);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Remove all cache keys starting with a given prefix.
 * @param {string} prefix
 */
export function invalidateCachedPrefix(prefix) {
  for (const key of Array.from(memoryCache.keys())) {
    if (key.startsWith(prefix)) memoryCache.delete(key);
  }
  for (const key of Array.from(pendingRequests.keys())) {
    if (key.startsWith(prefix)) pendingRequests.delete(key);
  }
  try {
    const fullPrefix = `${STORAGE_PREFIX}${prefix}`;
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const storageKey = sessionStorage.key(i);
      if (storageKey && storageKey.startsWith(fullPrefix)) {
        sessionStorage.removeItem(storageKey);
      }
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Deduplicate concurrent requests for the same cache key and cache the resolved result.
 * @param {string} key
 * @param {() => Promise<any>} fetcher
 * @param {{ force?: boolean, ttlMs?: number }} [options]
 */
export async function fetchWithCache(key, fetcher, { force = false, ttlMs = DEFAULT_CACHE_TTL_MS } = {}) {
  if (!force) {
    const cached = getCachedValue(key, ttlMs);
    if (cached !== null) return cached;
  }

  if (!force && pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }

  const promise = (async () => {
    try {
      const result = await fetcher();
      setCachedValue(key, result);
      return result;
    } finally {
      pendingRequests.delete(key);
    }
  })();

  pendingRequests.set(key, promise);
  return promise;
}
