import { useEffect, useState } from 'react';

export interface ArtEntry {
  viewBox: string;
  frames: string[];
}

const MAX_CACHE_ENTRIES = 32;
const lruCache = new Map<string, ArtEntry>();
const inflight = new Map<string, Promise<ArtEntry | undefined>>();

function touchLru(slug: string, entry: ArtEntry) {
  if (lruCache.has(slug)) lruCache.delete(slug);
  lruCache.set(slug, entry);
  if (lruCache.size > MAX_CACHE_ENTRIES) {
    const oldest = lruCache.keys().next().value;
    if (oldest) lruCache.delete(oldest);
  }
}

function fetchSlugArt(slug: string, signal?: AbortSignal): Promise<ArtEntry | undefined> {
  const cached = lruCache.get(slug);
  if (cached) {
    touchLru(slug, cached);
    return Promise.resolve(cached);
  }
  const existing = inflight.get(slug);
  if (existing) return existing;

  const safe = slug.replace(/[^a-zA-Z0-9_-]/g, '_');
  const p = fetch(`/data/art/${safe}.json`, { signal })
    .then((r) => (r.ok ? r.json() : undefined))
    .then((data: ArtEntry | undefined) => {
      if (data && Array.isArray(data.frames)) {
        touchLru(slug, data);
        return data;
      }
      return undefined;
    })
    .catch(() => undefined)
    .finally(() => {
      inflight.delete(slug);
    });

  inflight.set(slug, p);
  return p;
}

export function preloadExerciseArt(slugs: string[]): void {
  for (const s of slugs.slice(0, 4)) {
    if (s && !lruCache.has(s)) {
      fetchSlugArt(s).catch(() => {});
    }
  }
}

export function useExerciseArtEntry(slug?: string): {
  entry: ArtEntry | undefined;
  loading: boolean;
} {
  const [entry, setEntry] = useState<ArtEntry | undefined>(() =>
    slug ? lruCache.get(slug) : undefined
  );
  const [loading, setLoading] = useState<boolean>(() =>
    Boolean(slug && !lruCache.has(slug))
  );

  useEffect(() => {
    if (!slug) {
      setEntry(undefined);
      setLoading(false);
      return;
    }
    const hit = lruCache.get(slug);
    if (hit) {
      touchLru(slug, hit);
      setEntry(hit);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let mounted = true;
    setLoading(true);

    fetchSlugArt(slug, controller.signal).then((res) => {
      if (!mounted) return;
      setEntry(res);
      setLoading(false);
    });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [slug]);

  return { entry, loading };
}
