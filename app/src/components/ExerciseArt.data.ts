export interface ArtEntry {
  viewBox: string;
  frames: string[];
}

// eslint-disable-next-line @typescript-eslint/no-var-requires
const ART_MAP = require('../data/exerciseArt.json') as Record<string, ArtEntry>;

export function useExerciseArtEntry(slug?: string): {
  entry: ArtEntry | undefined;
  loading: boolean;
} {
  return {
    entry: slug ? ART_MAP[slug] : undefined,
    loading: false,
  };
}

export function preloadExerciseArt(_slugs: string[]): void {
  // Already bundled offline on native
}
