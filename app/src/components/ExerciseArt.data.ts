export interface ArtEntry {
  viewBox: string;
  frames: string[];
}

// eslint-disable-next-line @typescript-eslint/no-var-requires
const ART_MAP = require('../data/exerciseArt.json') as Record<string, ArtEntry>;

export function useExerciseArtEntry(slug?: string): ArtEntry | undefined {
  return slug ? ART_MAP[slug] : undefined;
}
