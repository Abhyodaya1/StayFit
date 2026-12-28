/**
 * C6. Crew Jams — Local Offline Demo Music Adapter (Zero API Keys).
 */

export interface CrewJamTrack {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  source: 'Spotify' | 'YouTube Music';
}

export const CREW_JAMS_PLAYLIST: CrewJamTrack[] = [
  { id: 'jam-1', title: 'Midnight City · Demo Mix', artist: 'Crew Jams', bpm: 128, source: 'Spotify' },
  { id: 'jam-2', title: 'Steel & Concrete', artist: 'Night Tempo', bpm: 134, source: 'YouTube Music' },
  { id: 'jam-3', title: 'Heavy Compound Flow', artist: 'Volt Collective', bpm: 142, source: 'Spotify' },
  { id: 'jam-4', title: 'Cool Down Echoes', artist: 'Lo-Fi Gym', bpm: 92, source: 'YouTube Music' },
];
