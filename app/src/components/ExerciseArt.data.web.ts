import { useEffect, useState } from 'react';

export interface ArtEntry {
  viewBox: string;
  frames: string[];
}

let cachedMap: Record<string, ArtEntry> | null = null;
let loadPromise: Promise<Record<string, ArtEntry>> | null = null;

function loadWebArtMap(): Promise<Record<string, ArtEntry>> {
  if (cachedMap) return Promise.resolve(cachedMap);
  if (!loadPromise) {
    loadPromise = Promise.all([
      fetch('/data/exerciseArt_0.json').then((r) => (r.ok ? r.json() : {})),
      fetch('/data/exerciseArt_1.json').then((r) => (r.ok ? r.json() : {})),
    ])
      .then(([p0, p1]) => {
        cachedMap = { ...p0, ...p1 };
        return cachedMap!;
      })
      .catch(() => ({}));
  }
  return loadPromise;
}

export function useExerciseArtEntry(slug?: string): ArtEntry | undefined {
  const [entry, setEntry] = useState<ArtEntry | undefined>(() =>
    slug && cachedMap ? cachedMap[slug] : undefined
  );

  useEffect(() => {
    if (!slug) {
      setEntry(undefined);
      return;
    }
    if (cachedMap) {
      setEntry(cachedMap[slug]);
      return;
    }
    let mounted = true;
    loadWebArtMap().then((map) => {
      if (mounted) setEntry(map[slug]);
    });
    return () => {
      mounted = false;
    };
  }, [slug]);

  return entry;
}
